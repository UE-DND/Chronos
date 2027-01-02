import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { createCourse } from '@chronos/core';
import { attachCourseDrag } from './timetable-course-drag';
import {
	createTimetableInteraction,
	TIMETABLE_LONG_PRESS_DELAY_MS,
	type TimetableDragSession
} from './timetable-interaction.svelte';

function pointer(type: string, clientX: number, clientY: number, pointerId = 1) {
	return Object.assign(new Event(type), {
		pointerId,
		clientX,
		clientY,
		button: 0,
		isPrimary: true
	}) as PointerEvent;
}

function setup({ editing = false, startY = 25 } = {}) {
	vi.useFakeTimers();
	vi.stubGlobal('window', new EventTarget());
	vi.stubGlobal('document', { elementFromPoint: () => null });
	const course = createCourse({
		id: 'c',
		name: 'Algebra',
		dayOfWeek: 1,
		startPeriod: 1,
		endPeriod: 2,
		weeks: [1]
	});
	const gridModel = {
		displayedPeriodCount: 8,
		visibleDays: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
			dayOfWeek,
			isToday: false,
			date: `2026-03-0${dayOfWeek + 1}`
		}))
	};
	const interaction = createTimetableInteraction();
	if (editing) interaction.enterEdit();
	const event = pointer('pointerdown', 25, startY);
	interaction.handleCourseCardPointerDown(event, (fromLongPress) => {
		interaction.beginDrag({ course, week: 1, columnIndex: 0, event, fromLongPress });
	});
	vi.advanceTimersByTime(TIMETABLE_LONG_PRESS_DELAY_MS);
	const grid = {
		scrollTop: 0,
		getBoundingClientRect: () => ({
			top: 0,
			bottom: 200,
			left: 0,
			width: gridModel.visibleDays.length * 50,
			height: gridModel.displayedPeriodCount * 50
		})
	} as HTMLElement;
	const drops: TimetableDragSession[] = [];
	const detach = attachCourseDrag({
		interaction,
		session: interaction.drag!,
		grid,
		model: gridModel,
		scrollport: grid,
		onDrop: (session) => drops.push(session)
	});
	return { interaction, drops, grid, detach };
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.useRealTimers();
});

describe('course drag ownership', () => {
	it('keeps a multi-period course in place when tapping its lower half in edit mode', () => {
		const { interaction, drops, detach } = setup({ editing: true, startY: 75 });
		window.dispatchEvent(pointer('pointerup', 25, 77));
		expect(drops).toEqual([]);
		expect(interaction.isDragging).toBe(false);
		expect(interaction.isEditing).toBe(true);
		detach();
	});

	it('enters edit without dropping on a stationary long press even if another pointer moves', () => {
		const { interaction, drops, detach } = setup();
		window.dispatchEvent(pointer('pointermove', 175, 199, 2));
		window.dispatchEvent(pointer('pointerup', 175, 199, 2));
		expect(interaction.isDragging).toBe(true);
		window.dispatchEvent(pointer('pointerup', 27, 25));
		expect(interaction.isEditing).toBe(true);
		expect(interaction.isDragging).toBe(false);
		expect(drops).toEqual([]);
		detach();
	});

	it.each([true, false])(
		'uses the release target before a queued edge scroll paints (already editing=%s)',
		(editing) => {
			const { interaction, drops, grid, detach } = setup({ editing });
			window.dispatchEvent(pointer('pointermove', 75, 199));
			window.dispatchEvent(pointer('pointerup', 125, 75));
			vi.advanceTimersByTime(30);
			expect(
				drops.map(({ targetDayOfWeek, targetStartPeriod }) => [targetDayOfWeek, targetStartPeriod])
			).toEqual([[3, 2]]);
			expect(grid.scrollTop).toBe(0);
			expect(interaction.isEditing).toBe(editing);
			detach();
		}
	);

	it('stops edge scrolling and cannot drop after the window loses focus', () => {
		const { interaction, drops, grid, detach } = setup();
		window.dispatchEvent(pointer('pointermove', 125, 199));
		vi.advanceTimersToNextTimer();
		const top = grid.scrollTop;
		expect(top).toBeGreaterThan(0);
		window.dispatchEvent(new Event('blur'));
		expect(interaction.isDragging).toBe(false);
		window.dispatchEvent(pointer('pointerup', 125, 199));
		vi.advanceTimersByTime(30);
		expect(grid.scrollTop).toBe(top);
		expect(drops).toEqual([]);
		detach();
		expect(window.dispatchEvent(new Event('touchmove', { cancelable: true }))).toBe(true);
	});
});
