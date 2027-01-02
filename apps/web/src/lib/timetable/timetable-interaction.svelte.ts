import type { Course } from '@chronos/core';
import { createSinglePointerSession } from '@chronos/ui-kit/gesture/single-pointer-session.svelte.ts';
import type { TimetableDropTarget } from './timetable-drop.svelte';

export const TIMETABLE_POINTER_THRESHOLD_PX = 5;
export const TIMETABLE_LONG_PRESS_DELAY_MS = 450;
const TIMETABLE_LONG_PRESS_CLICK_SUPPRESS_MS = 50;
const TIMETABLE_CLICK_GUARD_MS = 120;

export interface TimetableDragSession extends TimetableDropTarget {
	pointerId: number;
	persistAfterDrop: boolean;
	overDeleteZone: boolean;
}

interface DragGridGeometry {
	gridRect: { left: number; top: number; width: number; height: number };
	visibleDays: readonly { dayOfWeek: number }[];
	displayedPeriodCount: number;
}

function isEmptyTarget(target: EventTarget | null): boolean {
	return !(target as Element | null)?.closest('button');
}

function moved(event: PointerEvent, x: number, y: number) {
	return (
		Math.abs(event.clientX - x) > TIMETABLE_POINTER_THRESHOLD_PX ||
		Math.abs(event.clientY - y) > TIMETABLE_POINTER_THRESHOLD_PX
	);
}

export function createTimetableInteraction(options: { onLongPressFeedback?: () => void } = {}) {
	let editing = $state(false);
	let drag = $state<TimetableDragSession | null>(null);
	let clickGuardUntil = 0;
	let waitForMove = false;

	// Long-press tracker
	const pointer = createSinglePointerSession();
	let startX = 0;
	let startY = 0;
	let hasMoved = false;
	let longPressFired = false;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let releaseTimer: ReturnType<typeof setTimeout> | null = null;

	const armClickGuard = () => {
		clickGuardUntil = Date.now() + TIMETABLE_CLICK_GUARD_MS;
	};
	const isClickGuarded = () => Date.now() < clickGuardUntil;

	const clearTimer = () => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};
	const clearReleaseTimer = () => {
		if (releaseTimer !== null) {
			clearTimeout(releaseTimer);
			releaseTimer = null;
		}
	};
	const resetClickFlags = () => {
		clearReleaseTimer();
		longPressFired = false;
		hasMoved = false;
	};

	function enterEdit() {
		editing = true;
	}

	function enterEditFromLongPress() {
		enterEdit();
		options.onLongPressFeedback?.();
	}

	function exitEdit() {
		clearTimer();
		resetClickFlags();
		pointer.end();
		waitForMove = false;
		if (drag) {
			drag = null;
			armClickGuard();
		}
		editing = false;
	}

	function beginDrag({
		course,
		week,
		columnIndex,
		event,
		fromLongPress,
		button
	}: {
		course: Course;
		week: number;
		columnIndex: number;
		event: PointerEvent;
		fromLongPress: boolean;
		button?: HTMLButtonElement;
	}) {
		if (drag) return;
		// A long press already owns the pointer, but only a drag should capture it.
		if (pointer.owns(event)) pointer.end();
		if (!pointer.start(event, button)) return;
		startX = event.clientX;
		startY = event.clientY;
		// A tap can land on any row of a multi-period course, including in edit mode.
		waitForMove = true;
		editing = true;
		drag = {
			course,
			week,
			pointerId: event.pointerId,
			persistAfterDrop: !fromLongPress,
			targetColIndex: columnIndex,
			targetDayOfWeek: course.dayOfWeek,
			targetStartPeriod: course.startPeriod,
			overDeleteZone: false
		};
	}

	function updateDragFromPointer(event: PointerEvent, geometry: DragGridGeometry): boolean {
		if (!drag || event.pointerId !== drag.pointerId || waitForMove) return false;
		const visibleDayCount = geometry.visibleDays.length;
		if (
			visibleDayCount <= 0 ||
			geometry.displayedPeriodCount <= 0 ||
			geometry.gridRect.width <= 0 ||
			geometry.gridRect.height <= 0
		)
			return false;
		const colIdx = Math.max(
			0,
			Math.min(
				Math.floor(
					(event.clientX - geometry.gridRect.left) / (geometry.gridRect.width / visibleDayCount)
				),
				visibleDayCount - 1
			)
		);
		const rowHeight = geometry.gridRect.height / geometry.displayedPeriodCount;
		const span = drag.course.endPeriod - drag.course.startPeriod + 1;
		const periodIdx = Math.max(
			1,
			Math.min(
				Math.floor((event.clientY - geometry.gridRect.top) / rowHeight) + 1,
				geometry.displayedPeriodCount - span + 1
			)
		);
		const day = geometry.visibleDays[colIdx].dayOfWeek;
		if (
			drag.targetColIndex === colIdx &&
			drag.targetDayOfWeek === day &&
			drag.targetStartPeriod === periodIdx
		)
			return false;
		drag.targetColIndex = colIdx;
		drag.targetDayOfWeek = day;
		drag.targetStartPeriod = periodIdx;
		return true;
	}

	function setDragOverDeleteZone(over: boolean): boolean {
		if (!drag || waitForMove || drag.overDeleteZone === over) return false;
		drag.overDeleteZone = over;
		return true;
	}

	function endDrag(): TimetableDragSession | null {
		if (!drag) return null;
		const current = drag;
		drag = null;
		pointer.end();
		if (waitForMove) {
			waitForMove = false;
			return null;
		}
		editing = current.persistAfterDrop;
		armClickGuard();
		return current;
	}

	function watchLongPress(event: PointerEvent, onFire?: () => void) {
		if (editing || !pointer.start(event)) return;
		startX = event.clientX;
		startY = event.clientY;
		clearTimer();
		timer = setTimeout(() => {
			longPressFired = true;
			timer = null;
			enterEditFromLongPress();
			onFire?.();
		}, TIMETABLE_LONG_PRESS_DELAY_MS);
	}

	function notePointerMove(event: PointerEvent) {
		if (!moved(event, startX, startY)) return;
		if (drag?.pointerId === event.pointerId) waitForMove = false;
		if (pointer.owns(event) && !hasMoved) notePagerFirstMove();
	}

	function notePagerFirstMove() {
		hasMoved = true;
		clearTimer();
	}

	function finishPointer(event: PointerEvent, kind: 'up' | 'lost' | 'cancel') {
		if (pointer.id !== null && !pointer.owns(event)) return;
		clearTimer();
		pointer.end();
		if (kind === 'up' && longPressFired) {
			clearReleaseTimer();
			releaseTimer = setTimeout(() => {
				longPressFired = false;
				releaseTimer = null;
			}, TIMETABLE_LONG_PRESS_CLICK_SUPPRESS_MS);
		} else if (kind === 'cancel') {
			resetClickFlags();
		}
	}

	const notePointerLost = (event: PointerEvent) => finishPointer(event, 'lost');

	function consumeClickSuppression(): boolean {
		clearTimer();
		clearReleaseTimer();
		if (longPressFired) {
			longPressFired = false;
			return true;
		}
		if (hasMoved) {
			hasMoved = false;
			return true;
		}
		return false;
	}

	function createGridHandlers() {
		let emptyTap: { pointerId: number; x: number; y: number } | null = null;
		let suppressTouchClick = false;
		const cancelMovedTap = (event: PointerEvent) => {
			if (emptyTap?.pointerId === event.pointerId && moved(event, emptyTap.x, emptyTap.y)) {
				emptyTap = null;
			}
		};
		return {
			onpointerdown: (event: PointerEvent) => {
				if (event.button !== 0 || !event.isPrimary) return;
				emptyTap = null;
				suppressTouchClick = false;
				resetClickFlags();
				if (isClickGuarded() || !isEmptyTarget(event.target)) return;
				if (editing && !drag && event.pointerType === 'touch') {
					emptyTap = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
					suppressTouchClick = true;
				}
				watchLongPress(event);
			},
			onpointermove: (event: PointerEvent) => {
				cancelMovedTap(event);
				notePointerMove(event);
			},
			onpointerup: (event: PointerEvent) => {
				finishPointer(event, 'up');
				cancelMovedTap(event);
				if (emptyTap?.pointerId !== event.pointerId) return;
				emptyTap = null;
				// iOS can omit click on non-interactive grid content. Finish an empty tap
				// from its pointer sequence, but never from the long press that entered edit.
				if (editing && !drag && !isClickGuarded() && isEmptyTarget(event.target)) {
					exitEdit();
				}
			},
			onpointerleave: (event: PointerEvent) => {
				if (emptyTap?.pointerId === event.pointerId) emptyTap = null;
				notePointerLost(event);
			},
			onpointercancel: (event: PointerEvent) => {
				if (emptyTap?.pointerId === event.pointerId) emptyTap = null;
				finishPointer(event, 'cancel');
			},
			onclick: (event: MouseEvent) => {
				if (suppressTouchClick && event.detail !== 0) {
					suppressTouchClick = false;
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				if (consumeClickSuppression() || drag || isClickGuarded()) {
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				if (editing && isEmptyTarget(event.target)) exitEdit();
			}
		};
	}

	function handleCourseCardPointerDown(
		event: PointerEvent,
		onDragStart: (fromLongPress: boolean) => void
	) {
		if (event.button !== 0 || !event.isPrimary || drag || isClickGuarded()) return;
		resetClickFlags();
		if (editing) onDragStart(false);
		else watchLongPress(event, () => onDragStart(true));
	}

	function handleCourseCardClick(
		course: Course,
		event: MouseEvent,
		onCourseClick?: (course: Course) => void
	) {
		if (consumeClickSuppression() || editing || isClickGuarded()) {
			event.preventDefault();
			return;
		}
		onCourseClick?.(course);
	}

	function destroy() {
		exitEdit();
		clickGuardUntil = 0;
	}

	return {
		get drag() {
			return drag;
		},
		get isEditing() {
			return editing;
		},
		get isDragging() {
			return drag !== null;
		},
		enterEdit,
		enterEditFromLongPress,
		exitEdit,
		beginDrag,
		updateDragFromPointer,
		setDragOverDeleteZone,
		endDrag,
		notePointerMove,
		notePagerFirstMove,
		notePointerLost,
		createGridHandlers,
		handleCourseCardPointerDown,
		handleCourseCardClick,
		destroy
	};
}

export type TimetableInteraction = ReturnType<typeof createTimetableInteraction>;
