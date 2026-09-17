export type LoadingMode = 	"replace" | "inline";
export type IconPosition = 	"left" | "right" | "top" | "bottom";

export interface IconBtnProps {
	iconSize?: number | string;    // размер иконки
	iconPosition?: IconPosition;
	gap?: number | string;         // расстояние между иконкой и текстом
}

export interface BaseButtonProps {
	btnStyle?: "fill" | "outline" | null
	type?: "button" | "submit" | "reset";
	isNotAllowed?: boolean;
	loading?: boolean;
	loadingMode?: LoadingMode;
}