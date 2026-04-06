export type LoadingMode = 'replace' | 'inline';

export interface BaseButtonProps {
	isNotAllowed?: boolean;
	loading?: boolean;
	loadingMode?: LoadingMode;
}