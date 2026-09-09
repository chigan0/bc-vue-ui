<template>
	<div class="modal-close-btn c-pointer">
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<line x1="18" y1="6" x2="6" y2="18" />
			<line x1="6" y1="6" x2="18" y2="18" />
		</svg>
	</div>
</template>

<style scoped>
	.modal-close-btn {
		position: absolute;
		right: 0;
		top: 0;
		width: var(--close-w, 34px);
		height: var(--close-h, 34px);
		transform: translate(-50%, 50%);
		background: #fff;
		border-radius: 50%;
		box-shadow: 0px 4px 20px 0px #00000012;
		padding: var(--close-p, 6px);
		display: flex;
		justify-content: center;
		align-items: center;
		color: #6B7280;
		transition: color .15s;
		color: #111827;

		/* &:hover {
			color: #111827;
			transform: scale(1.05);
		} */
	}

	.modal-close-btn svg {
		width: 100%;
		height: 100%;
	}
</style>
