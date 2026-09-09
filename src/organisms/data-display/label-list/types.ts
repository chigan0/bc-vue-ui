export interface LabelListField {
	label: string;
	value?: unknown;
	copy?: boolean;
	children?: LabelListField[];
	info?: string;
	key?: string;
	/** Если задан — value рендерится как ссылка на этот URL (стилизована синим) */
	link?: string;
	/** Открывать ссылку в новой вкладке (target="_blank") */
	blank?: boolean;
	/** Не показывать value текстом (нужен с copy — копируется, но не отображается) */
	hideValue?: boolean;
}
