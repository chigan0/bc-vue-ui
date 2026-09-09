import { useStack } from '../../../../lib/composables/useStack';

const stack = useStack<{ z: number }>();

export function useModalStack() {
	const push = () => {
		const prev = stack.peek();
		const z = (prev?.z ?? 500) + 10;
		const { remove } = stack.push({ z });
		return { z, remove };
	};

	return { push };
}
