import type { Component } from 'vue';

export interface VerticalTabItem {
	key:          string;
	label:        string;
	icon?:        Component;
	children?:    VerticalTabItem[];
	emptyLabel?:  string;
	templateKey?: string;
	meta?:        Record<string, unknown>;
}
