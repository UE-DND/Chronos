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
	scrubbing: boolean;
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
	let gridKeys = $state.raw(
		Array.from({ length: 2 * WEEK_PAGER_NEIGHBOR_RADIUS + 1 }, (_, i) => `grid-${i}`)
	);
	let pageShift = $state(0);
	let pendingShift = $state(0);
	let adjacent = $state<'none' | 'next' | 'both'>('none');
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

	function setPaintWeek(week: number) {
		if (week === paintWeek) return;
		// Rotate just the mounted grids. Native scrolling expands the window from
		// three to five, keeping the same keys for weeks already on screen.
		if (paintWeek) {
			const radius = neighbors ? WEEK_PAGER_NEIGHBOR_RADIUS : 1;
			const first = WEEK_PAGER_NEIGHBOR_RADIUS - radius;
			const count = 2 * radius + 1;
			const shift = (((week - paintWeek) % count) + count) % count;
			const keys = gridKeys.slice();
			for (let i = 0; i < count; i++) {
				keys[first + i] = gridKeys[first + ((i + shift) % count)];
			}
			gridKeys = keys;
		}
		paintWeek = week;
	}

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
		setPaintWeek(context?.displayedWeek ?? 0);
	}
	function showAdjacent() {
		pendingShift = 0;
		cancelAnimationFrame(adjacentFrame);
		adjacent = 'both';
	}

	function warmAdjacent() {
		// Let the visible week's layout and title measurements paint first.
		// On dense timetables each neighboring grid can take a frame on its own.
		adjacentFrame = requestAnimationFrame(() => {
			adjacentFrame = requestAnimationFrame(() => {
				if (paintWeek === context?.endWeek || paintWeek === context?.startWeek) {
					showAdjacent();
					return;
				}
				adjacent = 'next';
				adjacentFrame = requestAnimationFrame(showAdjacent);
			});
		});
	}

	function collapse() {
		clearTimeout(collapseTimer);
		if (!neighbors || held || gestureStart !== null) return;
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
		setPaintWeek(week);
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
		if (!active || !node || !context) return;
		if (context.scrubbing) {
			position();
			return;
		}
		if (!touch?.isActive && Date.now() < suppressUntil) return;
		if (getPageWidth() <= 0) return;
		// Ignore stationary scroll events and snap corrections within the course tap threshold.
		if (
			gestureStart === null &&
			Math.abs(node.scrollLeft - settledOffset) <= TIMETABLE_POINTER_THRESHOLD_PX
		)
			return;
		// Native paging can cross multiple weeks. A click or vertical wheel alone
		// must not mount two extra grids.
		if (!touch?.isActive && !neighbors) {
			clearTimeout(collapseTimer);
			showAdjacent();
			neighbors = true;
		}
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
		const shift =
			previous?.scrubbing && !next.scrubbing ? next.displayedWeek - previous.displayedWeek : 0;
		// Insert/remove empty pages at the ends. Moving an attached grid through
		// the DOM would discard its layout and the measured course titles.
		if (shift && next.active) {
			// The preview already occupies the center grid. Shift the empty pages only.
			paintWeek = next.displayedWeek;
			pageShift += shift;
			pendingShift = shift;
			adjacent = 'none';
			cancelAnimationFrame(adjacentFrame);
			warmAdjacent();
		} else if (pendingShift && (changed || next.scrubbing)) showAdjacent();
		if (changed) interrupt();
		if (!next.active) {
			adjacent = 'none';
			cancelAnimationFrame(adjacentFrame);
		} else if (!previous?.active && node) warmAdjacent();
		if (gestureStart === null) {
			setPaintWeek(next.displayedWeek);
			// Let Svelte place the keyed pages before the browser resolves scroll snap.
			if (shift) queueMicrotask(position);
			else position();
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
				// A swipe can start before the scheduled warm-up has run.
				if (adjacent !== 'both') showAdjacent();
				const nextPaintWeek = context.startWeek + startPage;
				if (paintWeek === nextPaintWeek) return;
				// A second swipe can interrupt the first settle. Advance the model
				// window too, or a chain of swipes can outrun the prepared grids.
				setPaintWeek(nextPaintWeek);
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
			() => {
				held = true;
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
		const observer = new ResizeObserver((entries) => {
			if (node !== element) return;
			cachedPageWidth = measurePageWidth(element, entries?.[0]);
			// Native snapping can align a resized page before delivering its scroll event.
			suppressUntil = Date.now() + 150;
			interrupt();
			position();
		});
		observer.observe(element);
		position();
		if (active) warmAdjacent();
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
			adjacent = 'none';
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
		pageKey(week: number, center: number) {
			const offset = week - center;
			return Math.abs(offset) <= (neighbors ? WEEK_PAGER_NEIGHBOR_RADIUS : 1)
				? gridKeys[WEEK_PAGER_NEIGHBOR_RADIUS + offset]
				: week - pageShift;
		},
		modelWeek(week: number, center: number): number | null {
			if (week === center) return week;
			if (!active) return null;
			const distance = Math.abs(week - center);
			if (neighbors && distance <= WEEK_PAGER_NEIGHBOR_RADIUS) return week;
			if (distance !== 1) return null;
			if (adjacent === 'both' || (week > center && adjacent === 'next')) return week;
			// Retain the old offscreen grids until their warm-up frame. A new
			// swipe calls showAdjacent() synchronously before the first move.
			if (!pendingShift || !context) return null;
			const previous = week - pendingShift;
			return previous >= context.startWeek && previous <= context.endWeek ? previous : null;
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
