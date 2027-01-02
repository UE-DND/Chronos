import type { TimetableGridModel } from '@chronos/core';
import { haptic } from '#lib/haptic/haptic.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';
import { createRafCoalescer } from '#lib/utils/raf-coalescer.ts';
import type { TimetableDragSession, TimetableInteraction } from './timetable-interaction.svelte';

const EDGE_PX = 48;
const MAX_STEP_PX = 12;

function scrollAtEdge(container: HTMLElement, y: number, allowTop: boolean): boolean {
	const { top, bottom } = container.getBoundingClientRect();
	const distance =
		allowTop && y < top + EDGE_PX ? y - top - EDGE_PX : Math.max(0, y - bottom + EDGE_PX);
	const step =
		Math.sign(distance) * Math.round(Math.min(1, Math.abs(distance) / EDGE_PX) * MAX_STEP_PX);
	if (!step) return false;
	const previous = container.scrollTop;
	container.scrollTop = previous + step;
	return container.scrollTop !== previous;
}

/** Only the grid owning this gesture should intercept input outside its bounds. */
export function attachCourseDrag({
	interaction,
	session,
	grid,
	model,
	scrollport,
	onDrop
}: {
	interaction: TimetableInteraction;
	session: TimetableDragSession;
	grid: HTMLElement;
	model: Pick<TimetableGridModel, 'visibleDays' | 'displayedPeriodCount'>;
	scrollport: HTMLElement | null;
	onDrop: (session: TimetableDragSession) => void;
}) {
	const listeners = new AbortController();
	const { signal } = listeners;
	const owns = (event: PointerEvent) =>
		event.pointerId === session.pointerId && interaction.drag === session;

	function updateTarget(event: PointerEvent) {
		interaction.notePointerMove(event);
		const hit = document.elementFromPoint(event.clientX, event.clientY);
		const overDelete = hit?.closest('.timetable-delete-zone') != null;
		if (interaction.setDragOverDeleteZone(overDelete)) haptic.selection();
		if (!overDelete) {
			const changed = interaction.updateDragFromPointer(event, {
				gridRect: grid.getBoundingClientRect(),
				visibleDays: model.visibleDays,
				displayedPeriodCount: model.displayedPeriodCount
			});
			if (changed && getHostPlatform().isNative) haptic.selection();
		}
		return overDelete;
	}

	const frame = createRafCoalescer<PointerEvent>((event) => {
		if (!owns(event)) return;
		const overDelete = updateTarget(event);
		if (scrollport && scrollAtEdge(scrollport, event.clientY, !overDelete)) {
			frame.schedule(event);
		}
	});

	function release(event: PointerEvent) {
		if (!owns(event)) return;
		frame.cancel();
		// A release can arrive before the scheduled frame. Commit its exact target without scrolling.
		updateTarget(event);
		const current = interaction.endDrag();
		if (current) onDrop(current);
	}

	function cancel() {
		frame.cancel();
		if (interaction.drag === session) interaction.endDrag();
	}

	window.addEventListener(
		'pointermove',
		(event) => {
			if (owns(event)) frame.schedule(event);
		},
		{ signal }
	);
	window.addEventListener('pointerup', release, { signal });
	window.addEventListener(
		'pointercancel',
		(event) => {
			if (owns(event)) cancel();
		},
		{ signal }
	);
	window.addEventListener('blur', cancel, { signal });
	window.addEventListener(
		'touchmove',
		(event) => {
			if (event.cancelable) event.preventDefault();
		},
		{ passive: false, signal }
	);
	window.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });

	return () => {
		listeners.abort();
		frame.cancel();
	};
}
