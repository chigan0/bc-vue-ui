<script setup  lang="ts">
	import { ref, computed, useAttrs, onMounted, onBeforeUnmount } from 'vue';
	import { EModalVariant } from './Modal.type';
	import type { ModalSlots, ModalProps, ModalEmit } from './Modal.type';

	// defineOptions({ inheritAttrs: false });
	const attrs = useAttrs();

	// ==============================================================================
	//							Props, Emit && Slots  
	// ==============================================================================

	const slots = defineSlots<ModalSlots>();
	const emit = defineEmits<ModalEmit>();
	const props = withDefaults(defineProps<ModalProps>(), {
		variant: EModalVariant.BOTTOM_SLIDE,
		modalIndex: 502,
		defaultState: false,
	})

	// ==============================================================================
	//							Refs && Variables 
	// ==============================================================================

	const footerRef = ref<HTMLElement | null>(null);
	const modalState = ref(props.defaultState);
	const modalBody = ref<HTMLElement | null>(null);
	const isMounted = ref(false);
	const variantConfig: Record<EModalVariant, { class: string; transition: string }> = {
		[EModalVariant.BOTTOM_SLIDE]: { class: 'bottom-slide', transition: 'slide-up' },
		[EModalVariant.CENTER_POPUP]: { class: 'center-popup', transition: 'fade' },
		[EModalVariant.LEFT_SLIDE]:   { class: 'left-slide', transition: 'slide-left' },
		[EModalVariant.RIGHT_SLIDE]:  { class: 'right-slide', transition: 'slide-right' },
	}


	// ==============================================================================
	//							Computed 
	// ==============================================================================

	const resolvedVariant = computed(() => {
		return variantConfig[props.variant] || variantConfig[EModalVariant.BOTTOM_SLIDE];
	})

	// ==============================================================================
	//							Methods 
	// ==============================================================================

	const escClose = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose('esc') }
	const toggleModal = () => modalState.value = !modalState.value;

	const handleClose = (trigger: 'icon' | 'overlay' | 'esc') => {
		switchModal(false);

		// Вызываем конкретный emit вручную
		if (trigger === 'icon') emit('close:icon');
		else if (trigger === 'overlay') emit('close:overlay');
		else if (trigger === 'esc') emit('close:esc');

		// Обобщённый триггер
		emit('close:trigger', trigger);
	}

	const bodyOverflow = () => {
		if (typeof window === 'undefined') return;

		const body = document.body;
		if (modalState.value) {
			// Save scroll position
			body.dataset.scrollY = window.scrollY.toString();
			body.classList.add("body-no-scroll");
			body.style.top = `-${window.scrollY}px`;
		}

		else {
			const scrollY = body.dataset.scrollY || '0';
			body.classList.remove("body-no-scroll");
			body.style.top = '';
			window.scrollTo(0, parseInt(scrollY));
		}
	}

	const switchModal = (state: boolean | null = null) => {
		if (state === null || state === undefined || typeof state !== "boolean")
			toggleModal();

		else	
			modalState.value = state;

		
		bodyOverflow();
		requestAnimationFrame(bottomAutoPadding);
		emit('update:modelValue', modalState.value)
	}

	const bottomAutoPadding = () => {
		const bottomModalHeight = footerRef.value?.offsetHeight || 0;

		if ( bottomModalHeight < 0 || !modalBody.value )
			return 

		modalBody.value.style.paddingBottom = `${bottomModalHeight}px`;
	}

	// ==============================================================================
	//							Mounted, Unmount && Expose  
	// ==============================================================================

	onMounted(() => {
		isMounted.value = true;

		if (props.defaultState){
			bodyOverflow();
			requestAnimationFrame(bottomAutoPadding);
		}

		document.addEventListener("keydown", escClose);
		emit('update:modelValue', modalState.value)
	})

	onBeforeUnmount(() => {
		document.removeEventListener("keydown", escClose);
	})

	defineExpose({
		switchModal
	})
</script>

<template>
	<div>
	<!-- <teleport to="body" :disabled="!isMounted"> -->
		<transition>
			<div 
				class="modal-overlay flex align-end" 
				v-if="modalState" 
				@click="() => handleClose('overlay')"
				:style="{ zIndex: Number(modalIndex) - 1 }"
			>
			</div>
		</transition>

		<!-- 				v-bind="attrs"  -->
		
		<transition :name="resolvedVariant.transition">
			<div 
				:class="['modal', resolvedVariant.class]" 
				v-if="modalState" 
				:style="{ zIndex: modalIndex }" 
				@click.self="() => handleClose('overlay')"
			>

				<div class="modal-container container flex-col">
					<div class="modal-head">
						<div style="max-width: 90%;">
							<slot name="head"></slot>
						</div>

						<div 
							class="modal-close-btn c-pointer" 	
							@click="() => handleClose('icon')"
						>
							<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="64" height="64" viewBox="0 0 64 64">
								<image xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAABIhJREFUeF7Vm9urFVUcxz8H8UESs8uLgqbSgwQWQi/eNS1QK0Ht+BLWiz6IvvgqCP4BgqAgPSRij0GUGaV2s6cgFEqNk5aWdztCF8ouWDjfwxqYM+49e61ZvzV79no5HPas2b/PZ//WzG9mrTXE+DYReBFYDEwGbgEfAl+WjhuUf+cDS4GHgJvACeB6Mfihwj+CPgLM7kB3EngduDEg5E8Ch4AlpXj/B94EdgJ/6LNcwDL3S0+qALwMrAB+armEZ90v/UhFnF8By4G7EiDokczYTA+wtksQvLJ1qgfLAWCHBLwKvOXRIT/kR5cJ+tumFgKvuP8FpknAG9nY3hpIomGg4aCMaEMLhc9jXi8BbwMba1BcdRJ+qNHXsktdeMWwTQL2A9trRnTFSbhUs39stxh4ffewBLwMvBcRSb8yIRb+HvCEBEzIJJwBno6QcM1lwvcR5wjpGguv79KFf3NeBzwFfJENh8dCoigdKwnPARcjzuHT1QJeMS7Mhv6dYiX4TFYCfww87hNFl2NUOq/Mxta3Eeeo6qrSVjE+GnF+wesONlYSFwXofwsJt10mWEswh+8koK0SksB3E2ApQcPhfES6qmsy+CoBVhJ+dsOhroSk8L0EWEpQJpwLzITk8D4CLCWsAs56SmgE3leAlYRRd4vsJaEx+BABTUloFD5UgKUEDYdvSsOhcfg6Aqwk/AI8D5x2EvoCX1eApYQXgP+sy1vPC+3YYeVSOKSvRdn8u/vCKSFfXDp2XG0fep4YAVaZEBpz8fgo+NgMyAOxyIQ6EqLhrQT0IxNM4C0FNCnBDN5aQBMSTOFTCEgpwRw+lYAUEpLApxSQS/jcc56u6i6g1+4LytPadW4bnfrE1gFVcai8/Qx4ODLYu8Bq99Y68lQPdk8lwKK2L0b7J7A2e5t7ytpACgHW8DmzJGj1ioaVWbMWkAo+mQRLAanhixJecteX6EywEtAUfA6sC6OGgy6yUc1CQNPwRQnKhE9jDMQK6Be8mYQYARbwWmCh9Ygxk50aDlrj8EmdTKgrwAI+L281Gx07Ky0J69x5gjzUEWAJn6/atHip8pfLBMn0bqECUsDnwVpJUCZoraBXCxGQEt5Swj/ZFNwG4AMfA74CmoC3lqClf8d6SfAR0CS8pQStBJWE96sk9BLQD/hGJVQJ6Ce8tYRXgKOdMqGbgDbANyKhk4A2wVtLGC6vii0LaCO8tYRNwLv5SYsC2gyfTEIuQPB6rPTZadHtrnLBrcBMva9IFaMefGKW9eoWqQeo4xIgaK3WmNGraKj4vCn4YibESvgNmCsBu7N1AnsGCN5Swl4J0K8/r6aApn/5cpixw2FEAvQsXbVdrt9jvtdvEyPhbwn4tcbsTbK5ul60XT6vK2FUAjTRoI2Tvq1t8DHXhGMS8Bpw2JO+32O+V5ihmbBWArRnSG9QtIuiqrUdPrRYGrdnSLXAQUBlYqfnAz1Jbcn22Wn5+yC0OW4j+KIOwWq32D5gl3aPlmG1eWpNNiRmuY6am/8I+HoQqDvEqI1R2sg13X32XbY77h1AXGPtPmEGOuT+LwsSAAAAAElFTkSuQmCC" x="0" y="0" width="64" height="64"/>
							</svg>
						</div>
					</div>

					<div class="modal-body grow-1 flex-col" ref="modalBody">
						<slot></slot>
						
						<div class="footer" ref="footerRef" v-if="$slots.footer">
							<slot name="footer"></slot>
						</div>
					</div>
				</div>

			</div>
		</transition>
	</div>
	<!-- </teleport> -->
</template>

<style scoped>
	.modal-overlay{
		position: fixed;
		width: 100%;
		bottom: 0;
		left: 0;
		height: 100%;
		background-color: rgba(0, 0, 0, .45);
		z-index: 501;
	}

	.modal-container{
		gap: var(--modal-container-gap, 32px);
		height: 100%;
		width: 100%;
		max-width: var(--modal-max-width, none);
		padding: var(--modal-padding, 12px 16px);
		padding-bottom: 24px;
		background: #fff;
	}

	.modal-head{
		padding: 6px 0;
		position: relative;
	}

	.modal-close-btn{
		position: absolute;
		right: 0;
		top: 0;
		width: var(--close-w, 34px);
		height: var(--close-h, 34px);
		transform: translateY(15%);
    	background: #fff;
		border-radius: 50%;
		box-shadow: 0px 4px 20px 0px #00000012;
		padding: var(--close-p, 10px);
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.modal-close-btn svg{
		width: 100%;
		height: 100%;
	}

	.modal {
		position: fixed;
		bottom: 0;
		left: 0;
		overflow: hidden;
	}

	.bottom-slide{
		width: 100%;
		height: 80vh;
		max-height: 85vh;
	}

	.bottom-slide > .modal-container{
		border-radius: 12px 12px 0 0;
	}

	:is(
		.right-slide,
		.left-slide
	){
		height: 100%;
		width: 100%;
		max-width: 560px;
		max-height: unset;
	}

	.right-slide{
		left: unset;
		right: 0;
		border-radius: 12px 0 0 12px;
	}

	.left-slide{
		left: 0;
		border-radius: 0 12px 12px 0;	
	}

	.center-popup{
		z-index: 502;
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 95%;
		overflow: hidden;
		border-radius: 12px;
		min-height: max-content;
	}

	.center-popup > .modal-container{
		height: auto;
	}

	.center-popup > .modal-container{
		border-radius: 12px;
	}

	.modal-body{
		overflow-y: auto;
	}

	.footer{
		position: absolute;
		bottom: 0;
		width: 100%;
		background: #fff;
		box-shadow: 0px -5px 20px 0px #0000000D;
		left: 50%;
		transform: translate(-50%, 0);
		border-radius: 12px;
	}

	/* =============================================
					Transition
	=============================================== */
	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.25s ease;
	}
	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}
	.fade-enter-to,
	.fade-leave-from {
		opacity: 1;
	}

	.slide-up-enter-from,
	.slide-up-leave-to {
		transform: translateY(100%);
	}

	.slide-up-enter-active,
	.slide-up-leave-active {
		transition: transform 0.35s ease;
	}

	.slide-up-enter-to,
	.slide-up-leave-from {
		transform: translateY(0%);
	} 

	.slide-left-enter-from,
	.slide-left-leave-to {
		transform: translateX(-100%);
	}

	.slide-left-enter-active,
	.slide-left-leave-active {
		transition: transform 0.35s ease;
	}

	.slide-left-enter-to,
	.slide-left-leave-from {
		transform: translateX(0%);
	}

	.slide-right-enter-from,
	.slide-right-leave-to {
		transform: translateX(100%);
	}

	.slide-right-enter-active,
	.slide-right-leave-active {
		transition: transform 0.35s ease;
	}

	.slide-right-enter-to,
	.slide-right-leave-from {
		transform: translateX(0%);
	}

	/* Responsive */

	@media screen and (max-width: 560px) {
		:is(
			.right-slide,
			.left-slide
		){
			border-radius: 0;
		}
	}
</style>