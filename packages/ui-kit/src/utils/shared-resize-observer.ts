type ResizeCallback = (entry: ResizeObserverEntry) => void;

let observer: ResizeObserver | null = null;
const listeners = new WeakMap<Element, ResizeCallback>();

function ensureObserver(): ResizeObserver | null {
	if (typeof ResizeObserver === 'undefined') return null;
	if (!observer) {
		observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				listeners.get(entry.target)?.(entry);
			}
		});
	}
	return observer;
}

/** Extracts content-box inline/block dimensions from a ResizeObserverEntry without forcing layout. */
export function readResizeEntryBox(entry: ResizeObserverEntry): { width: number; height: number } {
	const box = entry.contentBoxSize?.[0];
	if (box) {
		return { width: box.inlineSize, height: box.blockSize };
	}
	return { width: entry.contentRect.width, height: entry.contentRect.height };
}

/** Subscribes an element to a single shared ResizeObserver instance across the page. */
export function observeResize(el: Element, callback: ResizeCallback): () => void {
	const shared = ensureObserver();
	if (!shared) return () => {};
	listeners.set(el, callback);
	shared.observe(el);
	return () => {
		if (listeners.get(el) === callback) {
			listeners.delete(el);
			shared.unobserve(el);
		}
	};
}
