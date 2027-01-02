import { tick } from 'svelte';
import {
	rearrangeCourseSchedule,
	type Course,
	type CourseRearrangement,
	type ReadonlyTimetable
} from '@chronos/core';

interface CoursePreview {
	course: Course;
	week: number;
	targetColIndex: number;
	targetStartPeriod: number;
}

export interface TimetableDropTarget extends CoursePreview {
	targetDayOfWeek: number;
}

export function createTimetableDropController(options: {
	getTimetable(): ReadonlyTimetable | null;
	save(timetableId: string, courseId: string, change: CourseRearrangement): Promise<Course | null>;
	onError(): void;
	onSaved(): void;
	onContextChange?(): void;
	rendered?: () => Promise<void>;
}) {
	let busy = $state(false);
	let preview = $state.raw<(CoursePreview & { concealedCourseId: string }) | null>(null);
	let context = { timetableId: null as string | null, week: 1, active: false };
	let generation = 0;
	function sync(next: typeof context) {
		if (
			next.timetableId !== context.timetableId ||
			next.week !== context.week ||
			next.active !== context.active
		) {
			generation++;
			preview = null;
			if (context.active) options.onContextChange?.();
		}
		context = next;
	}
	async function submit(session: TimetableDropTarget, displayedPeriodCount: number): Promise<void> {
		const timetable = options.getTimetable();
		if (
			busy ||
			!context.active ||
			!timetable ||
			timetable.id !== context.timetableId ||
			session.week !== context.week
		)
			return;
		const config = timetable.academicConfig;
		const change: CourseRearrangement = {
			targetDayOfWeek: session.targetDayOfWeek,
			targetStartPeriod: session.targetStartPeriod,
			currentWeek: session.week,
			displayedPeriodCount
		};
		const result = rearrangeCourseSchedule({
			...change,
			currentCourses: timetable.courses,
			draggedCourseId: session.course.id,
			totalWeeks: { startWeek: config.startWeek, endWeek: config.endWeek }
		});
		if (!result) return;
		const task = ++generation;
		busy = true;
		preview = {
			week: session.week,
			targetColIndex: session.targetColIndex,
			concealedCourseId: session.course.id,
			course: result.movedCourse,
			targetStartPeriod: result.movedCourse.startPeriod
		};
		try {
			let moved: Course | null;
			try {
				moved = await options.save(timetable.id, session.course.id, change);
			} catch {
				if (task === generation) options.onError();
				return;
			}
			if (task === generation && moved) {
				preview = { ...preview, course: moved, targetStartPeriod: moved.startPeriod };
			}
			options.onSaved();
			await (options.rendered ?? tick)();
		} finally {
			if (task === generation) preview = null;
			busy = false;
		}
	}
	return {
		get state() {
			return { busy, preview };
		},
		sync,
		submit,
		destroy() {
			sync({ ...context, active: false });
		}
	};
}
export type TimetableDropController = ReturnType<typeof createTimetableDropController>;
