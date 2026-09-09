import type { BcInputMask, BcInputType } from "../../../molecules/form/input/types";
import type { FileAccept } from "../file-upload/types/enums";
import type { Ref } from "vue";

export type FieldType = 'input' | 'password' | 'select' | 'multiselect' | 'checkbox' | 'file' | 'date' | 'datetime';

export interface FormField {
	key: string;
	label: string;
	type: FieldType;
	required?: boolean;
	default?: unknown;
	description?: string;
	hidden?: boolean;

	// input
	inputType?: BcInputType;
	maxLen?: number;
	minLen?: number;
	email?: boolean;
	mask?: BcInputMask;
	placeholder?: string;

	// select
	options?: any[] | Ref<any[]>;
	optionKey?: string | ((o: any) => string | number);
	optionLabel?: string | ((o: any) => string);
	resetEl?: boolean;

	// multiselect
	searchable?: boolean;
	max?: number;
	min?: number;

	// file
	multiple?: boolean;
	maxSize?: number;
	accept?: FileAccept[];
}

export interface BcFormCreateProps {
	schema: FormField[];
	modelValue: Record<string, any>;
	submitText?: string;
	showSubmit?: boolean;
	loading?: boolean;
	disabled?: boolean;
	/** Группы «хотя бы одно»: [['fieldA', 'fieldB'], ...] */
	requiredOr?: string[][];
}

export interface BcFormCreateEmits {
	(e: 'update:modelValue', value: Record<string, any>): void;
	(e: 'submit', value: Record<string, any>): void;
}

export interface BcFormCreateExpose {
	validate: () => boolean;
	reset: () => void;
}
