import type { AcademicConfig, Course, DeepReadonly } from '@chronos/core';
import type { CourseDraft } from '#lib/models/drafts.ts';

export type CourseRecurrenceMode = CourseDraft['recurrenceMode'];
export type CourseScheduleDraft = Pick<
	CourseDraft,
	'recurrenceMode' | 'dayOfWeek' | 'startPeriod' | 'endPeriod' | 'selectedWeeks'
>;

export type ResolvedCourseSchedule = Pick<
	Course,
	'dayOfWeek' | 'startPeriod' | 'endPeriod' | 'weeks'
>;

function sortedUniqueWeeks(weeks: readonly number[]): number[] {
	return [...new Set(weeks)].sort((left, right) => left - right);
}

export function createCourseScheduleDraft(): CourseScheduleDraft {
	return {
		recurrenceMode: 'all',
		dayOfWeek: null,
		startPeriod: null,
		endPeriod: null,
		selectedWeeks: []
	};
}

export function courseScheduleFromCourse(course: DeepReadonly<Course>): CourseScheduleDraft {
	const weeks = sortedUniqueWeeks(course.weeks);
	return {
		dayOfWeek: course.dayOfWeek,
		startPeriod: course.startPeriod,
		endPeriod: course.endPeriod,
		selectedWeeks: weeks,
		recurrenceMode: weeks.length ? 'weeks' : 'all'
	};
}

export function buildCourseSchedule(
	draft: CourseScheduleDraft,
	academicConfig: DeepReadonly<AcademicConfig>
): ResolvedCourseSchedule | null {
	const { startPeriod, endPeriod } = draft;
	const periodIndexes = new Set(academicConfig.periodTimes.map((period) => period.index));
	if (
		startPeriod === null ||
		endPeriod === null ||
		!periodIndexes.has(startPeriod) ||
		!periodIndexes.has(endPeriod) ||
		endPeriod < startPeriod
	) {
		return null;
	}

	const dayOfWeek = draft.dayOfWeek;
	if (dayOfWeek === null || dayOfWeek < 1 || dayOfWeek > 7) return null;

	if (draft.recurrenceMode === 'all') {
		return { dayOfWeek, startPeriod, endPeriod, weeks: [] };
	}

	const weeks = sortedUniqueWeeks(draft.selectedWeeks);
	return weeks.length > 0 ? { dayOfWeek, startPeriod, endPeriod, weeks } : null;
}
