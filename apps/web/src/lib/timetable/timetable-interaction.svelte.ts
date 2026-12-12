import type { Course, PlacedCourseCapsule } from '@chronos/core';
import { createSinglePointerSession } from '@chronos/ui-kit';
import { TIMETABLE_CLICK_GUARD_MS } from './week-navigation';

export const TIMETABLE_POINTER_THRESHOLD_PX = 5;
export const TIMETABLE_LONG_PRESS_DELAY_MS = 450;
const TIMETABLE_LONG_PRESS_CLICK_SUPPRESS_MS = 50;

export type TimetableInteractionMode = 'view' | 'edit' | 'dragging';

export interface TimetableDragSession {
	course: Course;
	placed: PlacedCourseCapsule;
	pointerId: number;
	week: number;
	targetColIndex: number;
	targetDayOfWeek: number;
	targetStartPeriod: number;
	persistAfterDrop: boolean;
	overDeleteZone: boolean;
}

export interface BeginDragInput {
	course: Course;
	placed: PlacedCourseCapsule;
	pointerId: number;
	week: number;
	targetColIndex: number;
	targetDayOfWeek: number;
	targetStartPeriod: number;
	persistAfterDrop: boolean;
	waitForMove?: boolean;
	originX?: number;
	originY?: number;
}

export interface DragTargetPatch {
	targetColIndex: number;
	targetDayOfWeek: number;
	targetStartPeriod: number;
}

export interface DragGridGeometry {
	gridRect: { left: number; top: number; width: number; height: number };
	visibleDays: readonly { dayOfWeek: number }[];
	displayedPeriodCount: number;
}

export interface GridHandlerOptions {
	onEmptyLongPress?: (event: PointerEvent) => void;
	onClickEmpty?: (event: MouseEvent) => void;
}

export interface CourseCardHandlerOptions {
	onCourseClick?: (course: Course) => void;
	onLongPress?: (course: Course, event: PointerEvent) => void;
	onDragStart?: (course: Course, event: PointerEvent) => void;
}

export interface TimetableInteractionOptions {
	now?: () => number;
	longPressDelayMs?: number;
	thresholdPx?: number;
	clickGuardMs?: number;
	onLongPressFeedback?: () => void;
}

function isEmptyTarget(target: EventTarget | null): boolean {
	return (
		typeof target !== 'object' ||
		target === null ||
		!('closest' in target) ||
		typeof (target as { closest?: unknown }).closest !== 'function' ||
		!(target as { closest: (selector: string) => unknown }).closest('.course-capsule, button')
	);
}

export function createTimetableInteraction(options: TimetableInteractionOptions = {}) {
	const now = options.now ?? Date.now;
	const longPressDelayMs = options.longPressDelayMs ?? TIMETABLE_LONG_PRESS_DELAY_MS;
	const thresholdPx = options.thresholdPx ?? TIMETABLE_POINTER_THRESHOLD_PX;
	const clickGuardMs = options.clickGuardMs ?? TIMETABLE_CLICK_GUARD_MS;

	let mode = $state<TimetableInteractionMode>('view');
	let drag = $state<TimetableDragSession | null>(null);
	let clickGuardUntil = $state(0);

	// Drag move lock
	let dragMoveLock: { pointerId: number; startX: number; startY: number } | null = null;

	// Long-press tracker
	const pointer = createSinglePointerSession();
	let startX = 0;
	let startY = 0;
	let hasMoved = false;
	let longPressFired = false;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let releaseTimer: ReturnType<typeof setTimeout> | null = null;
	let longPressCallback: ((event: PointerEvent) => void) | null = null;
	let longPressEvent: PointerEvent | null = null;

	const armClickGuard = () => {
		clickGuardUntil = now() + clickGuardMs;
	};
	const isClickGuarded = () => now() < clickGuardUntil;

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
	const clearLongPress = () => {
		clearTimer();
		clearReleaseTimer();
		pointer.end();
		longPressCallback = null;
		longPressEvent = null;
		hasMoved = false;
		longPressFired = false;
	};

	function enterEdit() {
		if (mode !== 'dragging') mode = 'edit';
	}

	function enterEditFromLongPress(_event: PointerEvent) {
		enterEdit();
		options.onLongPressFeedback?.();
	}

	function exitEdit() {
		clearLongPress();
		dragMoveLock = null;
		if (drag) {
			drag = null;
			armClickGuard();
		}
		mode = 'view';
	}

	function toggleEditing() {
		if (mode === 'view') enterEdit();
		else exitEdit();
	}

	function beginDrag(input: BeginDragInput): boolean {
		if (mode === 'dragging') return false;
		const { waitForMove = false, originX = 0, originY = 0, ...session } = input;
		drag = { ...session, overDeleteZone: false };
		dragMoveLock = waitForMove
			? { pointerId: session.pointerId, startX: originX, startY: originY }
			: null;
		mode = 'dragging';
		return true;
	}

	function updateDragTarget(patch: DragTargetPatch): boolean {
		if (!drag || dragMoveLock) return false;
		if (
			drag.targetColIndex === patch.targetColIndex &&
			drag.targetDayOfWeek === patch.targetDayOfWeek &&
			drag.targetStartPeriod === patch.targetStartPeriod
		)
			return false;
		drag.targetColIndex = patch.targetColIndex;
		drag.targetDayOfWeek = patch.targetDayOfWeek;
		drag.targetStartPeriod = patch.targetStartPeriod;
		return true;
	}

	function updateDragFromPointer(event: PointerEvent, geometry: DragGridGeometry): boolean {
		if (!drag || event.pointerId !== drag.pointerId || dragMoveLock) return false;
		const visibleDayCount = geometry.visibleDays.length;
		if (visibleDayCount <= 0 || geometry.displayedPeriodCount <= 0) return false;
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
		return updateDragTarget({
			targetColIndex: colIdx,
			targetDayOfWeek: geometry.visibleDays[colIdx]?.dayOfWeek ?? drag.targetDayOfWeek,
			targetStartPeriod: periodIdx
		});
	}

	function setDragOverDeleteZone(over: boolean): boolean {
		if (!drag || dragMoveLock || drag.overDeleteZone === over) return false;
		drag.overDeleteZone = over;
		return true;
	}

	function endDrag(): TimetableDragSession | null {
		if (drag && dragMoveLock) {
			dragMoveLock = null;
			drag = null;
			mode = 'edit';
			return null;
		}
		if (mode !== 'dragging' || !drag) return null;
		const current = drag;
		drag = null;
		mode = current.persistAfterDrop ? 'edit' : 'view';
		armClickGuard();
		return current;
	}

	function watchLongPress(event: PointerEvent, onFire: (event: PointerEvent) => void): boolean {
		if (mode !== 'view' || !pointer.start(event)) return false;
		startX = event.clientX;
		startY = event.clientY;
		hasMoved = false;
		longPressFired = false;
		longPressCallback = onFire;
		longPressEvent = event;
		clearTimer();
		timer = setTimeout(() => {
			longPressFired = true;
			timer = null;
			const cb = longPressCallback;
			const src = longPressEvent;
			longPressCallback = null;
			longPressEvent = null;
			if (cb && src) cb(src);
		}, longPressDelayMs);
		return true;
	}

	function notePointerMove(event: PointerEvent) {
		if (
			dragMoveLock &&
			event.pointerId === dragMoveLock.pointerId &&
			(Math.abs(event.clientX - dragMoveLock.startX) > thresholdPx ||
				Math.abs(event.clientY - dragMoveLock.startY) > thresholdPx)
		) {
			dragMoveLock = null;
		}
		if (
			pointer.owns(event) &&
			!hasMoved &&
			(Math.abs(event.clientX - startX) > thresholdPx ||
				Math.abs(event.clientY - startY) > thresholdPx)
		) {
			hasMoved = true;
			clearTimer();
		}
	}

	function notePagerFirstMove() {
		hasMoved = true;
		clearTimer();
		longPressCallback = null;
		longPressEvent = null;
	}

	function finishPointer(event: PointerEvent, kind: 'up' | 'lost' | 'cancel') {
		if (pointer.id !== null && !pointer.owns(event)) return;
		clearTimer();
		pointer.end();
		longPressCallback = null;
		longPressEvent = null;
		if (kind === 'up' && longPressFired) {
			clearReleaseTimer();
			releaseTimer = setTimeout(() => {
				longPressFired = false;
				releaseTimer = null;
			}, TIMETABLE_LONG_PRESS_CLICK_SUPPRESS_MS);
		} else if (kind === 'cancel') {
			clearReleaseTimer();
			hasMoved = false;
			longPressFired = false;
		}
	}

	const notePointerUp = (event: PointerEvent) => finishPointer(event, 'up');
	const notePointerLost = (event: PointerEvent) => finishPointer(event, 'lost');
	const notePointerCancel = (event: PointerEvent) => finishPointer(event, 'cancel');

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

	function createGridHandlers(handlerOptions: GridHandlerOptions = {}) {
		const { onEmptyLongPress, onClickEmpty } = handlerOptions;
		let emptyTap: { pointerId: number; x: number; y: number } | null = null;
		let suppressTouchClick = false;
		const cancelMovedTap = (event: PointerEvent) => {
			if (
				emptyTap?.pointerId === event.pointerId &&
				(Math.abs(event.clientX - emptyTap.x) > thresholdPx ||
					Math.abs(event.clientY - emptyTap.y) > thresholdPx)
			) {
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
				if (mode === 'edit' && event.pointerType === 'touch') {
					emptyTap = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
					suppressTouchClick = true;
				}
				if (mode !== 'view') return;
				watchLongPress(event, (pressEvent) => {
					if (onEmptyLongPress) onEmptyLongPress(pressEvent);
					else enterEditFromLongPress(pressEvent);
				});
			},
			onpointermove: (event: PointerEvent) => {
				cancelMovedTap(event);
				notePointerMove(event);
			},
			onpointerup: (event: PointerEvent) => {
				notePointerUp(event);
				cancelMovedTap(event);
				if (emptyTap?.pointerId !== event.pointerId) return;
				emptyTap = null;
				// iOS can omit click on non-interactive grid content. Finish an empty tap
				// from its pointer sequence, but never from the long press that entered edit.
				if (mode === 'edit' && !isClickGuarded() && isEmptyTarget(event.target)) {
					onClickEmpty?.(event);
				}
			},
			onpointerleave: (event: PointerEvent) => {
				if (emptyTap?.pointerId === event.pointerId) emptyTap = null;
				notePointerLost(event);
			},
			onpointercancel: (event: PointerEvent) => {
				if (emptyTap?.pointerId === event.pointerId) emptyTap = null;
				notePointerCancel(event);
			},
			onclick: (event: MouseEvent) => {
				if (suppressTouchClick && event.detail !== 0) {
					suppressTouchClick = false;
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				if (consumeClickSuppression() || mode === 'dragging' || isClickGuarded()) {
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				if (mode !== 'view' && isEmptyTarget(event.target)) onClickEmpty?.(event);
			}
		};
	}

	function createCourseCardHandlers(course: Course, handlerOptions: CourseCardHandlerOptions = {}) {
		const { onCourseClick, onLongPress, onDragStart } = handlerOptions;
		return {
			onpointerdown: (event: PointerEvent) => {
				if (event.button !== 0 || !event.isPrimary) return;
				resetClickFlags();
				if (mode === 'dragging' || isClickGuarded()) return;
				if (mode !== 'view') {
					onDragStart?.(course, event);
					return;
				}
				watchLongPress(event, (pressEvent) => onLongPress?.(course, pressEvent));
			},
			onpointermove: notePointerMove,
			onpointerup: notePointerUp,
			onpointerleave: notePointerLost,
			onpointercancel: notePointerCancel,
			onclick: (event: MouseEvent) => {
				if (consumeClickSuppression() || mode !== 'view' || isClickGuarded()) {
					event.preventDefault();
					return;
				}
				onCourseClick?.(course);
			}
		};
	}

	function destroy() {
		clearLongPress();
		dragMoveLock = null;
		drag = null;
		mode = 'view';
		clickGuardUntil = 0;
	}

	return {
		get mode() {
			return mode;
		},
		get drag() {
			return drag;
		},
		get isEditing() {
			return mode !== 'view';
		},
		get isDragging() {
			return mode === 'dragging';
		},
		get allowPagerTouch() {
			return mode === 'view';
		},
		enterEdit,
		enterEditFromLongPress,
		exitEdit,
		toggleEditing,
		beginDrag,
		updateDragTarget,
		updateDragFromPointer,
		setDragOverDeleteZone,
		endDrag,
		cancelDrag: endDrag,
		watchLongPress,
		notePointerMove,
		notePagerFirstMove,
		notePointerUp,
		notePointerLost,
		notePointerCancel,
		createGridHandlers,
		createCourseCardHandlers,
		isClickGuarded,
		destroy
	};
}

export type TimetableInteraction = ReturnType<typeof createTimetableInteraction>;
