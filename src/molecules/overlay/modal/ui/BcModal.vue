<script setup lang="ts">
	import { ref, watch, useSlots } from 'vue';
	import { useAttrs } from 'vue';
	import { BcBtn } from '../../../../atoms';
	import type { ModalSlots, ModalProps, ModalEmit } from '../model/Modal.type';
	import { EModalVariant } from '../model/Modal.type';
	import { useModal } from '../model/useModal';
	import ModalCloseBtn from './ModalCloseBtn.vue';
	import BcModal from './BcModal.vue';

	defineOptions({ inheritAttrs: false });
	const attrs = useAttrs();

	const slots = defineSlots<ModalSlots>();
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
		handleClose,
		showConfirmModal,
		confirmAndClose,
		cancelClose,
	} = useModal(props, emit);

	const confirmModalRef = ref<InstanceType<typeof BcModal>>();

	watch(showConfirmModal, val => {
		confirmModalRef.value?.switchModal(val);
	});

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
						<slot name="footer"></slot>
					</div>
				</div>
			</div>
		</transition>

		<BcModal
			v-if="props.confirmClose"
			ref="confirmModalRef"
			:variant="EModalVariant.CENTER_POPUP"
			style="--bc-center-popup-w: 400px"
			@close:trigger="cancelClose"
		>
			<template #head>
				<p class="font-600">
					{{ props.confirmTitle ?? 'Вы уверены что хотите закрыть?' }}
				</p>
			</template>

			<p class="bc-confirm-subtitle">
				{{ props.confirmSubtitle ?? 'После закрытия все не сохранённые данные будут утеряны' }}
			</p>

			<template #footer>
				<div class="bc-confirm-actions">
					<bc-btn @click="confirmAndClose" class="bc-confirm-btn--close grow-1 w-50">
						{{ props.confirmCloseText ?? 'Закрыть' }}
					</bc-btn>

					<bc-btn class="bc-confirm-btn--stay grow-1 w-50" @click="cancelClose">
						{{ props.confirmCancelText ?? 'Остаться' }}
					</bc-btn>

					<!-- <button class="bc-confirm-btn bc-confirm-btn--close" >
						{{ props.confirmCloseText ?? 'Закрыть' }}
					</button>

					<button class="bc-confirm-btn bc-confirm-btn--stay" @click="cancelClose">
						{{ props.confirmCancelText ?? 'Остаться' }}
					</button> -->
				</div>
			</template>
		</BcModal>
	</teleport>
</template>

<style scoped>
	.modal{
		--bc-modal-padding: 16px 32px;
		--modal-max-width: 560px;
	}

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
		padding: var(--bc-modal-padding);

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
		max-width: var(--bc-slide-max-width, var(--modal-max-width));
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
		justify-content: center;
		align-items: center;
		width: var(--bc-center-popup-w, 100%);
	}

	.center-popup > .modal-container {
		height: auto;
		border-radius: 12px;
	}

	.bc-modal-body {
		overflow-y: hidden;
		padding: var(--bc-modal-padding);

		scrollbar-width: thin;
    	scrollbar-color: var(--color-primary) #F9FAFB;
	}

	.modal-body__container{
		overflow-y: auto;
		height: 100%;
	}

	.bc-modal-footer {
		padding: var(--bc-modal-padding);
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

	.bc-confirm-subtitle {
		margin: 0;
		color: var(--grey-500-1);
		font-size: 14px;
		line-height: 1.5;
		font-weight: 600;
		text-align: center;
	}

	.bc-confirm-actions {
		display: flex;
		gap: 12px;
	}

	.bc-confirm-btn:hover { opacity: 0.85; }

	.bc-confirm-btn--close {
		background: var(--color-danger);
		color: #fff;
	}

	.bc-confirm-btn--stay {
		background: #f3f4f6;
		color: #111827;
	}
</style>
