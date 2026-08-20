import { ref, computed } from "vue";
import type { StepperStep, BcStepperModalEmits } from "./types";

export function useStepperModal(steps: () => StepperStep[], model: () => Record<string, any>, emit: BcStepperModalEmits) {
	const stepIndex  = ref(0);
	const passedKeys = ref(new Set<string>());
	const pending    = ref(false);

	const currentStep = computed(() => steps()[stepIndex.value] ?? null);
	const isFirst      = computed(() => stepIndex.value === 0);
	const isLast       = computed(() => stepIndex.value === steps().length - 1);

	const isStepReachable = (index: number): boolean => {
		if (index <= stepIndex.value) return true;
		return steps().slice(0, index).every(s => passedKeys.value.has(s.key));
	};

	const goToStep = (index: number) => {
		if (index === stepIndex.value || !isStepReachable(index)) return;
		stepIndex.value = index;
	};

	const goToStepByKey = (key: string) => {
		const index = steps().findIndex(s => s.key === key);
		if (index !== -1) goToStep(index);
	};

	const runCurrentAction = async (): Promise<boolean> => {
		const step = currentStep.value;
		if (!step?.action) return true;
		pending.value = true;
		try {
			return await step.action();
		} finally {
			pending.value = false;
		}
	};

	const next = async () => {
		const ok = await runCurrentAction();
		if (!ok) return;
		passedKeys.value.add(currentStep.value!.key);
		if (!isLast.value) stepIndex.value += 1;
	};

	const back = () => {
		if (!isFirst.value) stepIndex.value -= 1;
	};

	const submit = async () => {
		const ok = await runCurrentAction();
		if (!ok) return;
		passedKeys.value.add(currentStep.value!.key);
		emit('submit', model());
	};

	const reset = () => {
		stepIndex.value = 0;
		passedKeys.value = new Set();
	};

	return {
		stepIndex,
		currentStep,
		isFirst,
		isLast,
		pending,
		isStepReachable,
		goToStep,
		goToStepByKey,
		next,
		back,
		submit,
		reset,
	};
}
