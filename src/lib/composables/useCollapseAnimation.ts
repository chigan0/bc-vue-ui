// lib/composables/useCollapseAnimation.ts
// Плавная высота для v-if/v-show блоков внутри <Transition> — без transition:
// height нельзя анимировать от/до "auto", поэтому на входе/выходе временно
// подставляем целевую высоту в px (scrollHeight), а потом убираем инлайн-стили.
// Используется BcLabelList (сворачивание вложенных полей) и BcAccordion.
const TRANSITION = 'height 0.25s ease, padding-top 0.25s ease, padding-bottom 0.25s ease, margin-top 0.25s ease';

export function useCollapseAnimation() {
	const onEnter = (el: Element) => {
		const h  = el as HTMLElement;
		const cs = getComputedStyle(h);
		const pt = cs.paddingTop;
		const pb = cs.paddingBottom;
		const mt = cs.marginTop;
		const targetH = h.scrollHeight;
		h.style.height        = '0';
		h.style.paddingTop    = '0';
		h.style.paddingBottom = '0';
		h.style.marginTop     = '0';
		h.style.overflow      = 'hidden';
		requestAnimationFrame(() => {
			h.style.transition    = TRANSITION;
			h.style.height        = targetH + 'px';
			h.style.paddingTop    = pt;
			h.style.paddingBottom = pb;
			h.style.marginTop     = mt;
		});
	};

	const onAfterEnter = (el: Element) => {
		(el as HTMLElement).style.cssText = '';
	};

	const onLeave = (el: Element) => {
		const h = el as HTMLElement;
		h.style.height   = h.scrollHeight + 'px';
		h.style.overflow = 'hidden';
		requestAnimationFrame(() => {
			h.style.transition    = TRANSITION;
			h.style.height        = '0';
			h.style.paddingTop    = '0';
			h.style.paddingBottom = '0';
			h.style.marginTop     = '0';
		});
	};

	const onAfterLeave = (el: Element) => {
		(el as HTMLElement).style.cssText = '';
	};

	return { onEnter, onAfterEnter, onLeave, onAfterLeave };
}
