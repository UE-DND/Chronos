import { createAdaptiveTextToneSelector, type AdaptiveTextTone } from '@chronos/core';
import { getWallpaperBitmap, type DecodedWallpaperBitmap } from './wallpaper-theme';

interface WallpaperTextGeometry {
	/** Local background viewport; defaults to the shell wallpaper. */
	wallpaper?: HTMLElement;
	/** A positioned, proportionally scaled crop image, rather than a cover background. */
	image?: HTMLImageElement;
}

interface TextGroup {
	page: HTMLElement | null;
	scroll: HTMLElement | null;
	elements: HTMLElement[];
	targets: { element: HTMLElement; rect: DOMRect }[];
	pageRect?: DOMRect;
	startY: number;
}

/** Read geometry only when layout changes. Scrolling translates the measured
 * rectangles of each week header and period column independently. */
export function observeAdaptiveWallpaperText(
	container: HTMLElement,
	bitmap: DecodedWallpaperBitmap,
	isDark: boolean,
	geometry: WallpaperTextGeometry = {}
): () => void {
	const wallpaper =
		geometry.wallpaper ??
		container.closest('.shell-page')?.querySelector<HTMLElement>('[data-shell-wallpaper]');
	if (!wallpaper) return () => {};
	const selectTone = createAdaptiveTextToneSelector(
		bitmap.pixels,
		bitmap.width,
		bitmap.height,
		isDark
	);
	const styled = new Set<HTMLElement>();
	const groups = new Map<HTMLElement | null, TextGroup>();
	let pager: HTMLElement | null = null;
	let startX = 0;
	let viewport: DOMRect;
	let sample: DOMRect;
	let targetsDirty = true;
	let geometryDirty = true;
	let frame = 0;
	const scrolling = new Set<EventTarget>();
	const sizes = new ResizeObserver(scheduleFull);
	sizes.observe(container);
	sizes.observe(wallpaper);
	if (geometry.image) sizes.observe(geometry.image);

	function clearTone(element: HTMLElement) {
		delete element.dataset.adaptiveTone;
		styled.delete(element);
	}

	function regroup() {
		const previous = new Set(Array.from(groups.values()).flatMap((group) => group.elements));
		groups.clear();
		pager = geometry.image ? null : container.querySelector?.<HTMLElement>('.timetable-week-pager');
		const targets = container.querySelectorAll<HTMLElement>('[data-adaptive-text]');
		for (const element of targets) {
			const page = element.closest<HTMLElement>('.timetable-week-page');
			const scroll = geometry.image ? null : element.closest<HTMLElement>('.app-scroll-y');
			const key = scroll ?? page;
			let group = groups.get(key);
			if (!group) {
				group = { page, scroll, elements: [], targets: [], startY: 0 };
				groups.set(key, group);
			}
			group.elements.push(element);
			if (!previous.delete(element)) sizes.observe(element);
		}
		for (const element of previous) sizes.unobserve(element);
		targetsDirty = false;
	}

	function update() {
		frame = 0;
		if (targetsDirty) regroup();
		const full = geometryDirty || (pager && scrolling.has(pager));
		if (geometryDirty) {
			viewport = wallpaper!.getBoundingClientRect();
			sample = geometry.image?.getBoundingClientRect() ?? viewport;
			if (!viewport.width || !viewport.height || !sample.width || !sample.height) return;
			startX = pager?.scrollLeft ?? 0;
			for (const group of groups.values()) {
				group.pageRect = group.page?.getBoundingClientRect();
				group.startY = group.scroll?.scrollTop ?? 0;
				group.targets = group.elements.map((element) => ({
					element,
					rect: element.getBoundingClientRect()
				}));
			}
			geometryDirty = false;
		}
		const dx = (pager?.scrollLeft ?? 0) - startX;
		const tones = new Map<HTMLElement, AdaptiveTextTone>();
		const clear = full ? new Set(styled) : new Set<HTMLElement>();
		function visible(rect: DOMRect, x: number, y: number) {
			return (
				rect.width > 0 &&
				rect.height > 0 &&
				x + rect.width > viewport.left &&
				x < viewport.right &&
				y + rect.height > viewport.top &&
				y < viewport.bottom
			);
		}
		for (const group of groups.values()) {
			if (!full && (!group.scroll || !scrolling.has(group.scroll))) continue;
			const page = group.pageRect;
			if (page && !visible(page, page.left - dx, page.top)) continue;
			const dy = (group.scroll?.scrollTop ?? 0) - group.startY;
			for (const { element, rect } of group.targets) {
				const x = rect.left - (page ? dx : 0);
				const y = rect.top - dy;
				if (!visible(rect, x, y)) {
					if (styled.has(element)) clear.add(element);
					continue;
				}
				clear.delete(element);
				tones.set(
					element,
					selectTone(
						{
							x: (x - sample.left) / sample.width,
							y: (y - sample.top) / sample.height,
							width: rect.width / sample.width,
							height: rect.height / sample.height
						},
						geometry.image ? bitmap.width : viewport.width,
						geometry.image ? bitmap.height : viewport.height
					)
				);
			}
		}
		scrolling.clear();
		for (const element of clear) clearTone(element);
		for (const [element, tone] of tones) {
			if (element.dataset.adaptiveTone !== tone) element.dataset.adaptiveTone = tone;
			styled.add(element);
		}
	}

	function scheduleFull() {
		geometryDirty = true;
		if (!frame) frame = requestAnimationFrame(update);
	}
	function onScroll(event: Event) {
		const target = event.target as HTMLElement;
		if (!geometry.image && (target === pager || groups.get(target)?.scroll === target)) {
			scrolling.add(target);
			if (!frame) frame = requestAnimationFrame(update);
		} else scheduleFull();
	}

	const mutations = new MutationObserver((records) => {
		for (const record of records) {
			const target = record.target;
			if (target?.nodeType === 1 && (target as Element).closest('.timetable-grid-body')) continue;
			if (
				record.type === 'childList' ||
				record.attributeName === 'data-adaptive-text' ||
				(record.attributeName === 'class' &&
					target?.nodeType === 1 &&
					(target as Element).getAttribute('role') === 'region')
			)
				targetsDirty = true;
			scheduleFull();
		}
	});
	mutations.observe(container, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['class', 'data-adaptive-text']
	});
	if (geometry.image)
		mutations.observe(geometry.image, { attributes: true, attributeFilter: ['style'] });
	container.addEventListener('scroll', onScroll, true);
	window.addEventListener('resize', scheduleFull);
	scheduleFull();
	return () => {
		cancelAnimationFrame(frame);
		mutations.disconnect();
		sizes.disconnect();
		container.removeEventListener('scroll', onScroll, true);
		window.removeEventListener('resize', scheduleFull);
		for (const element of styled) clearTone(element);
	};
}

/** Load a wallpaper bitmap and observe adaptive text tone on `container` until cleanup. */
export function attachAdaptiveWallpaperText(
	container: HTMLElement,
	wallpaperUri: string,
	isDark: boolean,
	geometry?: WallpaperTextGeometry,
	options?: { defer?: boolean }
): () => void {
	const ac = new AbortController();
	let stop = () => {};
	const start = () => {
		void getWallpaperBitmap(wallpaperUri, ac.signal)
			.then((bitmap) => {
				if (!ac.signal.aborted) {
					stop = observeAdaptiveWallpaperText(container, bitmap, isDark, geometry);
				}
			})
			.catch(() => {});
	};
	const timer = options?.defer ? window.setTimeout(start, 0) : null;
	if (timer === null) start();
	return () => {
		if (timer !== null) window.clearTimeout(timer);
		ac.abort();
		stop();
	};
}
