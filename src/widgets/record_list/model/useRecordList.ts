import { ref, reactive } from 'vue';

export function useRecordList<T extends Record<string, any>>(
	props: Readonly<{
		modelValue:  T[];
		disabled?:   boolean;
		beforeSave?: (data: T, isEdit: boolean) => boolean | Promise<boolean>;
	}>,
	emit: {
		(e: 'update:modelValue', value: T[]): void;
		(e: 'saved', data: T, isEdit: boolean): void;
		(e: 'cancel'): void;
	},
	switchModal: (state: boolean) => void,
) {
	const editIndex = ref<number | null>(null);
	const saving    = ref(false);

	const draftRaw = reactive<Record<string, any>>({});
	const draft = new Proxy(draftRaw, {
		get(target, key) {
			const val = Reflect.get(target, key);
			return val === undefined ? null : val;
		},
	});

	const openAdd = () => {
		if (props.disabled) return;
		editIndex.value = null;
		Object.keys(draftRaw).forEach(k => delete draftRaw[k]);
		switchModal(true);
	};

	const openEdit = (index: number) => {
		editIndex.value = index;
		Object.keys(draftRaw).forEach(k => delete draftRaw[k]);
		Object.assign(draftRaw, props.modelValue[index]);
		switchModal(true);
	};

	const cancel = () => {
		switchModal(false);
		emit('cancel');
	};

	const save = async () => {
		const isEdit   = editIndex.value !== null;
		const snapshot = { ...draft } as T;

		if (props.beforeSave) {
			saving.value = true;
			const ok = await Promise.resolve(props.beforeSave(snapshot, isEdit)).catch(() => false);
			saving.value = false;
			if (!ok) return;
		}

		const list = [...props.modelValue];
		if (isEdit) {
			list[editIndex.value!] = snapshot;
		} else {
			list.push(snapshot);
		}

		emit('update:modelValue', list);
		emit('saved', snapshot, isEdit);
		switchModal(false);
	};

	const remove = (index: number) => {
		const list = [...props.modelValue];
		list.splice(index, 1);
		emit('update:modelValue', list);
	};

	return { draft, editIndex, saving, openAdd, openEdit, cancel, save, remove };
}
