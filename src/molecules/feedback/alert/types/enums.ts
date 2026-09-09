export const AlertType = {
	SUCCESS: 	"success",
	ERROR:		"error",
	WARNING:	"warning",
	INFO:		"info",
} as const


export const AlertPosition = {
	TOP_RIGHT: 		'top-right',
	TOP_LEFT: 		'top-left',
	BOTTOM_RIGHT:	'bottom-right',
	BOTTOM_LEFT: 	'bottom-left',
} as const 


export type AlertTypeU = typeof AlertType[keyof typeof AlertType];
export type AlertPositionU = typeof AlertPosition[keyof typeof AlertPosition];

