import { createCourse, createTimetable } from '@chronos/core';
import { describe, expect, it } from 'vite-plus/test';
import { createTimetableScreen } from './timetable-screen.svelte';

const course = createCourse({
	id: 'same-course-id',
	name: 'Algebra',
	dayOfWeek: 1,
	startPeriod: 1,
	endPeriod: 2,
	weeks: [1, 2]
});

function timetable(id: string) {
	return createTimetable({ id, name: id, courses: [course] });
}

function setup() {
	const writes: { timetableId?: string; courseId: string; week: number }[] = [];
	const saving = Promise.withResolvers<void>();
	const controller = {
		currentTimetable: timetable('A'),
		todayIso: '2026-03-09',
		now: new Date('2026-03-09'),
		resolveHolidays: () => [],
		rearrangeCourse: async () => null,
		async deleteCourseForWeek(courseId: string, week: number, timetableId?: string) {
			writes.push({ timetableId, courseId, week });
			await saving.promise;
		}
	};
	const screen = createTimetableScreen();
	screen.init({ controller, state: { initialized: true } });
	return { screen, controller, writes, saving };
}

describe('timetable interaction ownership', () => {
	it('ends a drag when a shorter term removes its week from the same timetable', () => {
		const { screen, controller } = setup();
		screen.setDisplayedWeek(2);
		const sync = () =>
			screen.drop.sync({ timetableId: 'A', week: screen.state.pagerWeek, active: true });
		sync();
		screen.interaction.beginDrag({
			course,
			week: 2,
			columnIndex: 0,
			event: { pointerId: 1, button: 0, isPrimary: true, clientX: 25, clientY: 25 } as PointerEvent,
			fromLongPress: false
		});
		sync();
		expect(screen.interaction.drag?.week).toBe(2);
		controller.currentTimetable = timetable('A');
		controller.currentTimetable.academicConfig.endWeek = 1;
		sync();
		expect(screen.state.pagerWeek).toBe(1);
		expect(screen.interaction.drag).toBeNull();
		expect(screen.state.isEditing).toBe(false);
	});

	it('rejects a stale confirmation when the new timetable contains the same course ID', async () => {
		const { screen, controller, saving, writes } = setup();
		screen.requestWeekDelete(course, 1);
		controller.currentTimetable = timetable('B');
		saving.resolve();
		await screen.confirmWeekDelete();
		expect(writes).toEqual([]);
		expect(screen.pendingWeekDelete).toBeNull();
	});

	it('keeps a newer confirmation when a previous save completes and ignores duplicate submissions', async () => {
		const { screen, controller, saving, writes } = setup();
		screen.requestWeekDelete(course, 1);
		const pending = screen.confirmWeekDelete();
		const duplicate = screen.confirmWeekDelete();
		expect(screen.pendingWeekDelete?.saving).toBe(true);
		controller.currentTimetable = timetable('B');
		screen.requestWeekDelete(course, 2);
		saving.resolve();
		await Promise.all([pending, duplicate]);
		expect(writes).toEqual([{ timetableId: 'A', courseId: course.id, week: 1 }]);
		expect(screen.pendingWeekDelete).toMatchObject({ timetableId: 'B', week: 2, saving: false });
	});

	it('discards edit, scrub and expansion state when the layout closes', () => {
		const { screen } = setup();
		screen.interaction.enterEdit();
		screen.previewWeek(3);
		screen.expandSlot('monday');
		screen.requestWeekDelete(course, 1);
		screen.destroy();
		expect(screen.state.isEditing).toBe(false);
		expect(screen.state.isScrubbing).toBe(false);
		expect([...screen.state.expandedSlots]).toEqual([]);
		expect(screen.pendingWeekDelete).toBeNull();
	});
});
