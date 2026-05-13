<script setup lang="ts">
	import { useAttrs } from 'vue';
	import type { ModalSlots, ModalProps, ModalEmit } from '../model/Modal.type';
	import { useModal } from '../model/useModal';
	import ModalCloseBtn from './ModalCloseBtn.vue';

	defineOptions({ inheritAttrs: false });
	const attrs = useAttrs();

	defineSlots<ModalSlots>();
	const emit = defineEmits<ModalEmit>();
	const props = defineProps<ModalProps>();

	const { 
		modalState, 
		currentZ, 
		isMounted, 
		resolvedVariant, 
		footerRef, 
		modalBody, 
		switchModal, 
		handleClose 
	} = useModal(props, emit);

	defineExpose({ switchModal });
</script>

<template>
	<teleport to="body" :disabled="!isMounted">
		<transition>
			<div
				v-if="modalState"
				class="modal-overlay"
				:style="{ zIndex: currentZ - 1 }"
				@click="handleClose('overlay')"
			/>
		</transition>

		<transition :name="resolvedVariant.transition">
			<div
				v-if="modalState"
				v-bind="attrs"
				:class="['modal', resolvedVariant.class]"
				:style="{ zIndex: currentZ }"
				@click.self="handleClose('overlay')"
			>
				<div class="modal-container flex-col">
					<div class="modal-head">
						<div style="max-width: 90%">
							<slot name="head" />
						</div>
						<modal-close-btn @click="handleClose('icon')" />
					</div>

					<div class="bc-modal-body grow-1 flex-col" ref="modalBody">
						<div class="modal-body__container">
							<slot />
						</div>
					</div>

					<div class="bc-modal-footer" ref="footerRef" v-if="$slots.footer">
						<slot name="footer" />
					</div>
				</div>
			</div>
		</transition>
	</teleport>
</template>

<style scoped>
	.modal-overlay {
		position: fixed;
		inset: 0;
		background-color: rgba(0, 0, 0, .45);
	}

	.modal-container {
		height: 100%;
		width: 100%;
		gap: var(--modal-container-gap, 12px);
		max-width: var(--modal-max-width, none);
		background: #fff;
	}

	.modal-head {
		/* padding: 6px 0; */
		position: relative;
		padding: 16px 24px;
		
	}

	.modal {
		position: fixed;
		bottom: 0;
		left: 0;
		overflow: hidden;
	}

	.bottom-slide {
		width: 100%;
		height: 80vh;
		max-height: 85vh;
	}

	.bottom-slide > .modal-container {
		border-radius: 12px 12px 0 0;
	}

	:is(.right-slide, .left-slide) {
		height: 100%;
		width: 100%;
		max-width: 560px;
		max-height: unset;
	}

	.right-slide {
		left: unset;
		right: 0;
		border-radius: 12px 0 0 12px;
	}

	.left-slide {
		left: 0;
		border-radius: 0 12px 12px 0;
	}

	.center-popup {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		/* width: 95%; */
		overflow: hidden;
		border-radius: 12px;
		min-height: max-content;
		display: flex;
		justify-self: center;
		align-items: center;
		width: var(--bc-center-popup-w, max-content);
	}

	.center-popup > .modal-container {
		height: auto;
		border-radius: 12px;
	}

	.bc-modal-body {
		overflow-y: hidden;
		padding: 16px 24px;
	}

	.modal-body__container{
		overflow-y: auto;
		height: 100%;
	}

	.bc-modal-footer {
		padding: 16px 24px;
		/* position: absolute;
		bottom: 0; */
		width: 100%;
		background: #fff;
		box-shadow: 0px -5px 20px 0px #0000000D;
		left: 50%;
		/* transform: translate(-50%, 0); */
		border-radius: 12px;
	}

	.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
	.fade-enter-from, .fade-leave-to { opacity: 0; }
	.fade-enter-to, .fade-leave-from { opacity: 1; }

	.slide-up-enter-from, .slide-up-leave-to { transform: translateY(100%); }
	.slide-up-enter-active, .slide-up-leave-active { transition: transform 0.35s ease; }
	.slide-up-enter-to, .slide-up-leave-from { transform: translateY(0%); }

	.slide-left-enter-from, .slide-left-leave-to { transform: translateX(-100%); }
	.slide-left-enter-active, .slide-left-leave-active { transition: transform 0.35s ease; }
	.slide-left-enter-to, .slide-left-leave-from { transform: translateX(0%); }

	.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }
	.slide-right-enter-active, .slide-right-leave-active { transition: transform 0.35s ease; }
	.slide-right-enter-to, .slide-right-leave-from { transform: translateX(0%); }

	@media screen and (max-width: 560px) {
		:is(.right-slide, .left-slide) { border-radius: 0; }
	}
</style>
