import {
	pagerPreviewWeekFromScroll,
	scrollOffsetFromWeek,
	WEEK_PAGER_NEIGHBOR_RADIUS,
	weekPagerPageWidth
} from './week-navigation';
import { createWeekPagerSnap } from './week-pager-snap';
import { createWeekPagerTouch } from './week-pager-touch';
import { TIMETABLE_POINTER_THRESHOLD_PX } from './timetable-interaction.svelte';

export interface WeekPagerContext {
	timetableId: string | null;
	startWeek: number;
	endWeek: number;
	displayedWeek: number;
	navigationRevision?: number;
	active: boolean;
	allowTouch: boolean;
}
export function createWeekPagerController(options: {
	setPreview(week: number): void;
	clearPreview(): void;
	setDisplayedWeek(week: number): void;
	onFirstMove(): void;
	onCompleted(): void;
}) {
	let context: WeekPagerContext | undefined;
	let node: HTMLElement | undefined;
	let dispose: (() => void) | undefined;
	let snap: ReturnType<typeof createWeekPagerSnap> | undefined;
	let touch: ReturnType<typeof createWeekPagerTouch> | undefined;
	let ready = $state(false);
	let paintWeek = $state(0);
	let adjacent = $state(false);
	let neighbors = $state(false);
	let active = $state(false);
	let held = false;
	let gestureStart: number | null = null;
	let settledOffset = 0;
	let generation = 0;
	let suppressUntil = 0;
	let settleTimer: ReturnType<typeof setTimeout> | undefined;
	let collapseTimer: ReturnType<typeof setTimeout> | undefined;
	let adjacentFrame = 0;

	let cachedPageWidth = 0;

	function measurePageWidth(element: HTMLElement, entry?: ResizeObserverEntry): number {
		const boxWidth = entry?.contentBoxSize?.[0]?.inlineSize;
		if (boxWidth && boxWidth > 0) return boxWidth;
		return weekPagerPageWidth(element);
	}

	function getPageWidth(): number {
		if (cachedPageWidth > 0) return cachedPageWidth;
		if (!node) return 0;
		cachedPageWidth = weekPagerPageWidth(node);
		return cachedPageWidth;
	}

	function clearTimers() {
		clearTimeout(settleTimer);
		clearTimeout(collapseTimer);
		settleTimer = undefined;
		collapseTimer = undefined;
	}
	function position() {
		if (!node || !context) return;
		const width = getPageWidth();
		if (width <= 0) return;
		const left = scrollOffsetFromWeek(context.displayedWeek, width, context.startWeek);
		if (Math.abs(node.scrollLeft - left) >= 2) {
			suppressUntil = Date.now() + 150;
			node.scrollTo({ left, behavior: 'instant' });
		}
		settledOffset = node.scrollLeft;
		ready = true;
	}
	function interrupt() {
		generation++;
		clearTimers();
		touch?.cancel();
		snap?.cancel();
		gestureStart = null;
		neighbors = false;
		options.clearPreview();
		paintWeek = context?.displayedWeek ?? 0;
		position();
	}
	function expand() {
		clearTimeout(collapseTimer);
		neighbors = true;
	}
	function collapse() {
		clearTimeout(collapseTimer);
		if (held || gestureStart !== null) return;
		const task = generation;
		collapseTimer = setTimeout(() => {
			if (task === generation) neighbors = false;
		}, 400);
	}
	function publish(commitPaintWeek = false) {
		if (!node || !context) return;
		const width = getPageWidth();
		const preview = pagerPreviewWeekFromScroll(
			node.scrollLeft,
			width,
			context.startWeek,
			context.endWeek
		);
		if (preview === null) return;
		options.setPreview(preview);
		const week = Math.round(preview);
		// Keep mounted pages stable while touch drag/settle is animating; shift only after settle.
		if (!commitPaintWeek && touch?.isActive) return;
		paintWeek = week;
		if (week !== context.displayedWeek) {
			context = { ...context, displayedWeek: week };
			options.setDisplayedWeek(week);
		}
	}
	function finish() {
		if (!active || !node || touch?.isActive || snap?.isAnimating || held || gestureStart === null)
			return;
		clearTimeout(settleTimer);
		const start = gestureStart;
		publish(true);
		gestureStart = null;
		settledOffset = node.scrollLeft;
		options.clearPreview();
		if (context?.displayedWeek !== start) options.onCompleted();
		collapse();
	}
	function scroll() {
		if (!active || !node || !context || (!touch?.isActive && Date.now() < suppressUntil)) return;
		if (getPageWidth() <= 0) return;
		// Ignore stationary scroll events and snap corrections within the course tap threshold.
		if (
			gestureStart === null &&
			Math.abs(node.scrollLeft - settledOffset) <= TIMETABLE_POINTER_THRESHOLD_PX
		)
			return;
		// Touch swipes are clamped to ±1 page (already mounted); only expand for multi-page scrolling.
		if (!touch?.isActive) expand();
		if (gestureStart === null) {
			generation++;
			gestureStart = context.displayedWeek;
			options.onFirstMove();
		}
		publish(false);
		clearTimeout(settleTimer);
		const task = generation;
		settleTimer = setTimeout(() => {
			if (task === generation && gestureStart !== null) publish(false);
		}, 90);
	}
	function sync(next: WeekPagerContext) {
		const previous = context;
		context = next;
		active = next.active;
		const changed =
			previous &&
			(previous.timetableId !== next.timetableId ||
				previous.startWeek !== next.startWeek ||
				previous.endWeek !== next.endWeek ||
				// publish() updates context before echoing a pager-driven week.
				previous.displayedWeek !== next.displayedWeek ||
				previous.navigationRevision !== next.navigationRevision ||
				(previous.active && !next.active) ||
				(previous.allowTouch && !next.allowTouch));
		if (changed) interrupt();
		if (!next.active) {
			adjacent = false;
			cancelAnimationFrame(adjacentFrame);
		} else if (!previous?.active && node)
			adjacentFrame = requestAnimationFrame(() => {
				if (active) adjacent = true;
			});
		if (gestureStart === null) {
			paintWeek = next.displayedWeek;
			position();
		}
	}
	function attach(element: HTMLElement) {
		dispose?.();
		node = element;
		cachedPageWidth = weekPagerPageWidth(element);
		ready = false;
		held = false;
		generation++;
		const listeners = new AbortController();
		const eventOptions = { signal: listeners.signal, passive: true };
		const settled = () => {
			if (node === element) finish();
		};
		snap = createWeekPagerSnap(element, settled, getPageWidth);
		touch = createWeekPagerTouch(element, {
			enabled: () => active && Boolean(context?.allowTouch),
			suspendSnap: (value) => snap?.setSuspended(value),
			onSettled: () => {
				// A reduced-motion swipe can settle before the first browser scroll event.
				if (node !== element) return;
				if (
					gestureStart === null &&
					context &&
					Math.abs(element.scrollLeft - settledOffset) > TIMETABLE_POINTER_THRESHOLD_PX
				) {
					gestureStart = context.displayedWeek;
					options.onFirstMove();
				}
				finish();
			},
			getPageWidth,
			onTouchStartPage: (startPage) => {
				if (!context) return;
				const nextPaintWeek = context.startWeek + startPage;
				if (paintWeek === nextPaintWeek) return;
				// A second swipe can interrupt the first settle. Advance the model
				// window too, or a chain of swipes can outrun the prepared grids.
				paintWeek = nextPaintWeek;
				if (nextPaintWeek !== context.displayedWeek) {
					context = { ...context, displayedWeek: nextPaintWeek };
					options.setDisplayedWeek(nextPaintWeek);
				}
			}
		});
		element.addEventListener('scroll', scroll, eventOptions);
		element.addEventListener('scrollend', settled, eventOptions);
		element.addEventListener(
			'pointerdown',
			(event) => {
				held = true;
				// Wait for touch scrolling so mounting extra weeks does not swallow iOS taps.
				if (active && event.pointerType !== 'touch') expand();
			},
			eventOptions
		);
		const release = () => {
			held = false;
			collapse();
		};
		element.ownerDocument.addEventListener('pointerup', release, {
			...eventOptions,
			capture: true
		});
		element.ownerDocument.addEventListener('pointercancel', release, {
			...eventOptions,
			capture: true
		});
		for (const type of ['wheel', 'keydown'])
			element.addEventListener(
				type,
				() => {
					if (active) {
						expand();
						collapse();
					}
				},
				eventOptions
			);
		const observer = new ResizeObserver((entries) => {
			if (node !== element) return;
			cachedPageWidth = measurePageWidth(element, entries?.[0]);
			// Native snapping can align a resized page before delivering its scroll event.
			suppressUntil = Date.now() + 150;
			interrupt();
		});
		observer.observe(element);
		position();
		if (active)
			adjacentFrame = requestAnimationFrame(() => {
				if (node === element && active) adjacent = true;
			});
		let detached = false;
		dispose = () => {
			if (detached) return;
			detached = true;
			listeners.abort();
			observer.disconnect();
			interrupt();
			touch?.destroy();
			snap?.destroy();
			cancelAnimationFrame(adjacentFrame);
			touch = undefined;
			snap = undefined;
			node = undefined;
			cachedPageWidth = 0;
			adjacent = false;
			held = false;
			ready = false;
		};
		return dispose;
	}
	const state = {
		get ready() {
			return ready;
		},
		get paintWeek() {
			return paintWeek;
		},
		get paintAdjacent() {
			return adjacent;
		},
		get paintRadius() {
			return !active ? 0 : neighbors ? WEEK_PAGER_NEIGHBOR_RADIUS : 1;
		}
	};
	return {
		get state() {
			return state;
		},
		attach,
		sync,
		destroy() {
			dispose?.();
			dispose = undefined;
		}
	};
}
