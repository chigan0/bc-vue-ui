export enum BcCopyWrapperPosition {
	CenterRight = 'center-right',
	CenterLeft  = 'center-left',
}

export interface BcCopyWrapperProps {
	tag?: keyof HTMLElementTagNameMap
	content?:       string | number
	position?:      BcCopyWrapperPosition
	alwaysVisible?: boolean
	gap?: number;
}
