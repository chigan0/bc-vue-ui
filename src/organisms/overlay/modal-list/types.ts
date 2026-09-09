import type { Component } from 'vue';
import type { EModalVariant } from '../../../molecules/overlay/modal';

export interface BcModalListItem {
	key:             string | number;
	title:           string;
	icon?:           Component;
	meta?:           unknown;
	description?:    string;
	actionLabel?:    string;
	onAction?:       () => void;
	disabled?:       boolean | (() => boolean);
	disabledReason?: string | (() => string | undefined);
}

export interface BcModalListProps {
	title:       string;
	totalLabel?: string;
	total?:      number;
	items:       BcModalListItem[];
	variant?:    EModalVariant;
	maxWidth?:   string;
}

export interface BcModalListExpose {
	open:  () => void;
	close: () => void;
}
