import type { Course } from './course';
import type { DeepReadonly } from '../types/readonly';
import type { AcademicWeekRange } from './course-merge';

export type AcademicWeekBounds = AcademicWeekRange;

function effectiveWeeks(course: DeepReadonly<Course>, bounds: AcademicWeekBounds): number[] {
	return course.weeks.length > 0
		? course.weeks.filter((w) => w >= bounds.startWeek && w <= bounds.endWeek)
		: Array.from(
				{ length: Math.max(0, bounds.endWeek - bounds.startWeek + 1) },
				(_, i) => bounds.startWeek + i
			);
}

export function findCourseScheduleConflicts(
	candidate: DeepReadonly<Course>,
	courses: readonly DeepReadonly<Course>[],
	bounds: AcademicWeekBounds
): DeepReadonly<Course>[] {
	const candidateWeeks = new Set(effectiveWeeks(candidate, bounds));
	return courses.filter(
		(c) =>
			c.id !== candidate.id &&
			c.dayOfWeek === candidate.dayOfWeek &&
			c.startPeriod <= candidate.endPeriod &&
			candidate.startPeriod <= c.endPeriod &&
			effectiveWeeks(c, bounds).some((w) => candidateWeeks.has(w))
	);
}
