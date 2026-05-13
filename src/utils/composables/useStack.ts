export function useStack<T>() {
	const items: T[] = [];

	const push = (item: T) => {
		const prev = items[items.length - 1];
		items.push(item);

		return {
			prev,
			remove: () => {
				const i = items.lastIndexOf(item);
				if (i !== -1) items.splice(i, 1);
			},
		};
	};

	const peek = () => items[items.length - 1];

	return { push, peek };
}
