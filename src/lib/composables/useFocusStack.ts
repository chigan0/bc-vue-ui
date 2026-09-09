import { useStack } from './useStack';

export interface FocusEntry {
	close: () => void
	onKey?: (e: KeyboardEvent) => boolean
}

const stack = useStack<FocusEntry>();
let attached = false;

const onKeydown = (e: KeyboardEvent) => {
	const top = stack.peek();
	if (!top?.onKey) return;
	if (top.onKey(e)) {
		e.preventDefault();
		top.close();
	}
};

export function useFocusStack() {
	const push = (entry: FocusEntry) => {
		const { remove } = stack.push(entry);

		if (!attached) {
			document.addEventListener('keydown', onKeydown);
			attached = true;
		}

		return {
			remove: () => {
				remove();
				if (!stack.peek()) {
					document.removeEventListener('keydown', onKeydown);
					attached = false;
				}
			},
		};
	};

	return { push };
}
