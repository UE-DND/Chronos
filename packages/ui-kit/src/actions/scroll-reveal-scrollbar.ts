const HIDE_DELAY_MS = 900;
const MIN_THUMB_PX = 24;
const HOST_LAYOUT_CLASSES = new Set([
	'flex-1',
	'min-h-0',
	'h-full',
	'w-full',
	'mx-auto',
	'grow',
	'shrink-0'
]);

export function splitScrollLayoutClasses(classNames: Iterable<string>): {
	hostClasses: string[];
	scrollClasses: string[];
} {
	const hostClasses: string[] = [];
	const scrollClasses: string[] = [];
	for (const c of classNames) {
		(HOST_LAYOUT_CLASSES.has(c) || c.startsWith('max-w-') ? hostClasses : scrollClasses).push(c);
	}
	return { hostClasses, scrollClasses };
}

export interface ScrollThumbMetrics {
	visible: boolean;
	height: number;
	offset: number;
}

export function computeScrollThumbMetrics(
	scrollTop: number,
	scrollHeight: number,
	clientHeight: number,
	minThumbPx = MIN_THUMB_PX
): ScrollThumbMetrics {
	if (scrollHeight <= clientHeight + 1) return { visible: false, height: 0, offset: 0 };
	const height = Math.max((clientHeight / scrollHeight) * clientHeight, minThumbPx);
	const offset = (scrollTop / (scrollHeight - clientHeight)) * (clientHeight - height);
	return { visible: true, height, offset };
}

/** Reveals a custom overlay thumb while the element is scrolling, then hides it again. */
export function scrollRevealScrollbar(node: HTMLElement) {
	const parent = node.parentNode;
	if (!parent) return { destroy() {} };

	const host = document.createElement('div');
	host.className = 'secondary-scroll-host';
	const { hostClasses: migratedClasses, scrollClasses } = splitScrollLayoutClasses(node.classList);
	node.className = scrollClasses.join(' ');
	host.classList.add(...migratedClasses);

	const thumb = document.createElement('div');
	thumb.className = 'secondary-scroll-thumb';
	thumb.setAttribute('aria-hidden', 'true');

	parent.insertBefore(host, node);
	host.append(node, thumb);

	const addedFillClasses = !node.classList.contains('h-full');
	if (addedFillClasses) node.classList.add('h-full', 'w-full');

	let hideTimer: ReturnType<typeof setTimeout> | undefined;
	const updateThumb = () => {
		const m = computeScrollThumbMetrics(node.scrollTop, node.scrollHeight, node.clientHeight);
		thumb.style.display = m.visible ? '' : 'none';
		if (m.visible) {
			thumb.style.height = `${m.height}px`;
			thumb.style.transform = `translateY(${m.offset}px)`;
		}
	};
	const reveal = () => {
		host.classList.add('is-scrolling');
		updateThumb();
		clearTimeout(hideTimer);
		hideTimer = setTimeout(() => {
			host.classList.remove('is-scrolling');
			hideTimer = undefined;
		}, HIDE_DELAY_MS);
	};

	node.addEventListener('scroll', reveal, { passive: true });
	const resizeObserver = new ResizeObserver(updateThumb);
	resizeObserver.observe(node);
	updateThumb();

	return {
		destroy() {
			node.removeEventListener('scroll', reveal);
			resizeObserver.disconnect();
			clearTimeout(hideTimer);
			host.classList.remove('is-scrolling');
			if (host.isConnected) {
				if (parent.isConnected) parent.insertBefore(node, host);
				host.remove();
			}
			node.classList.add(...migratedClasses);
			if (addedFillClasses) node.classList.remove('h-full', 'w-full');
		}
	};
}
