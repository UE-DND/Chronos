import { describe, expect, it, vi } from 'vite-plus/test';
import { createCourse, createTimetable, type Timetable, type Course } from '@chronos/core';
import { createTimetableDropController } from './timetable-drop.svelte';
function harness(rendered: () => Promise<void> = async () => {}) {
	let timetable: Timetable | null = createTimetable({
		id: 'a',
		name: 'A',
		courses: [
			createCourse({ id: 'c', name: 'A', dayOfWeek: 1, startPeriod: 1, endPeriod: 2, weeks: [2] })
		]
	});
	let resolve!: (moved: Course | null) => void;
	let reject!: (error: Error) => void;
	const save = vi.fn(
		(_id: string, _courseId: string, _change: import('@chronos/core').CourseRearrangement) =>
			new Promise<import('@chronos/core').Course | null>((yes, no) => {
				resolve = yes;
				reject = no;
			})
	);
	const onError = vi.fn();
	const controller = createTimetableDropController({
		getTimetable: () => timetable,
		save,
		onError,
		onSaved: vi.fn(),
		rendered
	});
	controller.sync({ timetableId: 'a', week: 2, active: true });
	const session = {
		course: timetable.courses[0]!,
		week: 2,
		targetColIndex: 1,
		targetDayOfWeek: 2,
		targetStartPeriod: 3
	};
	return {
		controller,
		session,
		save,
		onError,
		resolve: (moved: Course | null = null) => resolve(moved),
		reject: () => reject(new Error('disk')),
		switch: () => {
			timetable = createTimetable({ id: 'b', name: 'B' });
			controller.sync({ timetableId: 'b', week: 2, active: true });
		}
	};
}
describe('timetable drop submission', () => {
	it('uses the persisted canonical course in the settling preview', async () => {
		const painted = Promise.withResolvers<void>();
		const h = harness(() => painted.promise);
		const pending = h.controller.submit(h.session, 10);
		h.resolve({ ...h.session.course, id: 'canonical-after-merge', startPeriod: 3, endPeriod: 4 });
		await vi.waitFor(() =>
			expect(h.controller.state.preview?.course.id).toBe('canonical-after-merge')
		);
		painted.resolve();
		await pending;
		expect(h.controller.state.preview).toBeNull();
	});

	it('retains canonical preview during slow save and rejects another drop', async () => {
		const h = harness();
		const pending = h.controller.submit(h.session, 10);
		expect(h.controller.state.busy).toBe(true);
		expect(h.controller.state.preview?.course.startPeriod).toBe(3);
		await h.controller.submit(h.session, 10);
		expect(h.save).toHaveBeenCalledTimes(1);
		h.resolve();
		await pending;
		expect(h.controller.state.preview).toBeNull();
		expect(h.controller.state.busy).toBe(false);
	});
	it('removes failed preview and reports the save error', async () => {
		const h = harness();
		const pending = h.controller.submit(h.session, 10);
		h.reject();
		await pending;
		expect(h.controller.state.preview).toBeNull();
		expect(h.onError).toHaveBeenCalledOnce();
	});
	it('propagates a render failure after commit and releases the settling preview', async () => {
		const failure = new Error('render');
		const h = harness(async () => {
			throw failure;
		});
		const pending = h.controller.submit(h.session, 10);
		h.resolve();
		await expect(pending).rejects.toBe(failure);
		expect(h.controller.state).toEqual({ busy: false, preview: null });
	});
	it('keeps saving the captured timetable after context changes without restoring old preview', async () => {
		const h = harness();
		const pending = h.controller.submit(h.session, 10);
		h.switch();
		expect(h.controller.state.preview).toBeNull();
		expect(h.controller.state.busy).toBe(true);
		h.resolve();
		await pending;
		expect(h.save.mock.calls[0]?.[0]).toBe('a');
		expect(h.controller.state.preview).toBeNull();
	});
});
