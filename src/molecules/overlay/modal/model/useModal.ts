import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { EModalVariant } from './Modal.type';
import type { ModalProps, ModalEmit } from './Modal.type';
import { useFocusStack } from '../../../../lib/composables/useFocusStack';
import { useModalStack } from './useModalStack';

const variantConfig: Record<EModalVariant, { class: string; transition: string }> = {
	[EModalVariant.BOTTOM_SLIDE]: { class: 'bottom-slide', transition: 'slide-up' },
	[EModalVariant.CENTER_POPUP]: { class: 'center-popup', transition: 'fade' },
	[EModalVariant.LEFT_SLIDE]:   { class: 'left-slide',   transition: 'slide-left' },
	[EModalVariant.RIGHT_SLIDE]:  { class: 'right-slide',  transition: 'slide-right' },
};

export function useModal(props: ModalProps, emit: ModalEmit) {
	const { push: pushFocus } = useFocusStack();
	const { push: pushModal } = useModalStack();

	const footerRef   = ref<HTMLElement | null>(null);
	const modalBody   = ref<HTMLElement | null>(null);
	const modalState  = ref(props.defaultState ?? false);
	const isMounted   = ref(false);
	const currentZ    = ref(510);

	let focusLayer: { remove: () => void } | null = null;
	let modalLayer: { z: number; remove: () => void } | null = null;

	const resolvedVariant = computed(
		() => variantConfig[props.variant ?? EModalVariant.BOTTOM_SLIDE] ?? variantConfig[EModalVariant.BOTTOM_SLIDE]
	);

	const bottomAutoPadding = () => {
		const h = footerRef.value?.offsetHeight || 0;
		if (h < 0 || !modalBody.value) return;
		modalBody.value.style.paddingBottom = `${h}px`;
	};

	const bodyOverflow = () => {
		if (typeof window === 'undefined') return;
		const body = document.body;
		if (modalState.value) {
			body.dataset.scrollY = window.scrollY.toString();
			body.classList.add('body-no-scroll');
			body.style.top = `-${window.scrollY}px`;
		} else {
			const scrollY = body.dataset.scrollY || '0';
			body.classList.remove('body-no-scroll');
			body.style.top = '';
			window.scrollTo(0, parseInt(scrollY));
		}
	};

	const openLayers = () => {
		modalLayer = pushModal();
		currentZ.value = modalLayer.z;
		focusLayer = pushFocus({ close: () => handleClose('esc'), onKey: (e) => e.key === 'Escape' });
	};

	const closeLayers = () => {
		modalLayer?.remove();
		focusLayer?.remove();
		modalLayer = null;
		focusLayer = null;
	};

	const showConfirmModal = ref(false);
	let pendingTrigger: 'icon' | 'overlay' | 'esc' | null = null;

	const switchModal = (state: boolean | null = null) => {
		const prev = modalState.value;

		if (typeof state !== 'boolean') modalState.value = !modalState.value;
		else modalState.value = state;

		if (!prev && modalState.value) openLayers();
		else if (prev && !modalState.value) closeLayers();

		bodyOverflow();
		// requestAnimationFrame(bottomAutoPadding);
		emit('update:modelValue', modalState.value);
	};

	const doClose = (trigger: 'icon' | 'overlay' | 'esc') => {
		switchModal(false);
		if (trigger === 'icon') emit('close:icon');
		else if (trigger === 'overlay') emit('close:overlay');
		else if (trigger === 'esc') emit('close:esc');
		emit('close:trigger', trigger);
	};

	const handleClose = (trigger: 'icon' | 'overlay' | 'esc') => {
		if (props.confirmClose) {
			pendingTrigger = trigger;
			showConfirmModal.value = true;
			return;
		}
		doClose(trigger);
	};

	const confirmAndClose = () => {
		const trigger = pendingTrigger ?? 'icon';
		pendingTrigger = null;
		showConfirmModal.value = false;
		doClose(trigger);
	};

	const cancelClose = () => {
		pendingTrigger = null;
		showConfirmModal.value = false;
	};

	onMounted(() => {
		isMounted.value = true;
		if (props.defaultState) {
			openLayers();
			bodyOverflow();
			// requestAnimationFrame(bottomAutoPadding);
		}
		emit('update:modelValue', modalState.value);
	});

	// Разрешаем управлять открытием/закрытием снаружи через v-model,
	// а не только через switchModal() по ref (нужно для кастомных модалок-обёрток).
	watch(() => props.modelValue, (val) => {
		if (val == null || val === modalState.value) return;
		switchModal(val);
	});

	onBeforeUnmount(() => {
		if (modalState.value) closeLayers();
	});

	return { modalState, currentZ, isMounted, resolvedVariant, footerRef, modalBody, switchModal, handleClose, showConfirmModal, confirmAndClose, cancelClose };
}
