import type { Component } from 'vue';

export interface VerticalTabItem {
	key:          string;
	label:        string;
	icon?:        Component;
	children?:    VerticalTabItem[];
	emptyLabel?:  string;
	templateKey?: string;
	meta?:        Record<string, unknown>;
	/** Не рендерить контент вкладки, пока пользователь не зайдёт на неё хотя бы раз */
	lazy?:        boolean;
	/** false — при уходе со вкладки размонтировать её и рендерить заново при следующем заходе (без памяти состояния). По умолчанию true — вкладка остаётся смонтированной. */
	keepAlive?:   boolean;
}
