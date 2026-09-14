// accordion/useBcAccordion.ts
import type { InjectionKey } from 'vue';
import type { BcAccordionContext, BcAccordionEmits, BcAccordionProps } from './types';

export const BC_ACCORDION_CONTEXT: InjectionKey<BcAccordionContext> = Symbol('bc-accordion');

// modelValue — string (single) или string[] (multiple). Наружу форма не меняется:
// в single-режиме emit всегда шлёт string | null, в multiple — всегда string[].
export function useBcAccordion(props: BcAccordionProps, emit: BcAccordionEmits) {
	const openKeys = (): string[] => {
		if (props.modelValue == null) return [];
		return Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue];
	};

	const isOpen = (key: string): boolean => openKeys().includes(key);

	const isDisabled = (): boolean => !!props.disabled;

	const toggle = (key: string): void => {
		// Дублируем проверку здесь (не только в BcAccordionItem.onToggle) — так
		// disabled глушит и любой другой путь вызова toggle из контекста, не только клик.
		if (isDisabled()) return;

		const wasOpen = isOpen(key);

		if (props.multiple) {
			const next = wasOpen ? openKeys().filter(k => k !== key) : [...openKeys(), key];
			emit('update:modelValue', next);
			return;
		}

		// single — открытие одного закрывает остальные; повторный клик по открытому закрывает всё.
		emit('update:modelValue', wasOpen ? null : key);
	};

	const context: BcAccordionContext = { isOpen, toggle, isDisabled };

	return { context };
}
