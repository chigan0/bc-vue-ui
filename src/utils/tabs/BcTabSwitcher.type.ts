export interface BcTabSwitcherItem {
	key:   string;
	label: string;
}

export interface BcTabSwitcherProps {
	tabs: BcTabSwitcherItem[];
	modelValue?: string;
	/** Не рендерить содержимое таба, пока его не открыли хотя бы раз */
	lazy?: boolean;
	/** Не убирать из DOM содержимое уже открытых табов при переключении (v-show вместо v-if) */
	keepAlive?: boolean;
}
