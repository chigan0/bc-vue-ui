export interface Tabs{
	key: string;
	placeholder: string;
}

export interface BcTabsProps{
	items: Tabs[]
	modelValue?: string;
	defaultKey?: string | null;
	emitOnInit?: boolean;
}