import { ref, computed, watch, type Ref, type ComputedRef } from 'vue';

export interface UseFieldErrorReturn {
	internalErrorMessage: Ref<string | null>;
	isDirty:              Ref<boolean>;
	finalError:           ComputedRef<string | null>;
	isValidRef:           ComputedRef<boolean>;
	isValid:              () => boolean;
	validate:             (force?: boolean) => boolean;
	resetError:           () => void;
}

/**
 * @param getValue    reactive getter for the field value — watched for changes to mark dirty
 * @param getExternal getter for `externalErrorMessage` prop — has display priority over internal
 * @param getError    pure validity check: returns null when valid, error string when invalid
 */
export function useFieldError<V>(
	getValue:    () => V,
	getExternal: () => string | null | undefined,
	getError:    () => string | null,
): UseFieldErrorReturn {
	const internalErrorMessage = ref<string | null>(null);
	const isDirty              = ref(false);

	const finalError = computed<string | null>(() => getExternal() ?? internalErrorMessage.value);
	const isValidRef = computed(() => !getExternal() && getError() === null);

	const isValid = (): boolean => isValidRef.value;

	const validate = (force = false): boolean => {
		if (!force && !isDirty.value) return true;

		const external = getExternal();
		const error    = getError();
		const valid    = !external && error === null;

		if (valid) {
			internalErrorMessage.value = null;
			return true;
		}

		// External error takes visual priority — suppress internal
		if (external) {
			internalErrorMessage.value = null;
			return false;
		}

		internalErrorMessage.value = error;
		return false;
	};

	const resetError = (): void => {
		internalErrorMessage.value = null;
		isDirty.value              = false;
	};

	// Value changed → mark dirty, auto-clear internal error
	watch(getValue, () => {
		isDirty.value = true;
		if (internalErrorMessage.value && !getExternal()) {
			internalErrorMessage.value = null;
		}
	});

	// External error appeared → suppress internal
	watch(getExternal, (ext) => {
		if (ext) internalErrorMessage.value = null;
	});

	return { internalErrorMessage, isDirty, finalError, isValidRef, isValid, validate, resetError };
}
