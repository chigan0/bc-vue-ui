export interface Tabs{
	key: string;
	placeholder: string;
}

export type MemoryType = 'url' | 'localStorage';

export interface BcTabsProps{
	items: Tabs[]
	modelValue?: string;
	defaultKey?: string | null;
	emitOnInit?: boolean;
	memory?: MemoryType;
	memoryKey?: string;
}