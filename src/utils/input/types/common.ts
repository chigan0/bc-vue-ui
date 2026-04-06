// validators/common.ts

import type { BcInputProps } from './BcInput.types';

export const inputTypes = ["bc-number", "bc-date"] as const;
export type InputType = typeof inputTypes[number];

// Input passed to a validator during user typing
export type ValidatorFn = (
	value: string,
	isDeleting: boolean,
	props: BcInputProps
) => { valid: boolean; value: string };

// Optional context wrapper, if using object-style validator calls
export interface ValidatorProps {
	value: string;
	isDeleting: boolean;
	props: BcInputProps;
}

// Each entry in the inputValidators registry
export interface ValidatorObject {
	validator: ValidatorFn;
	isValid?: (value: string, props: BcInputProps) => boolean;
	publicType: string
}
