import type { Course } from './course';
import { cloneDomainValue } from './clone-domain-value';
import { resolveCourseWeeks, type AcademicWeekRange } from './course-merge';
import type { DeepReadonly } from '../types/readonly';

export interface DeleteCourseForWeekOptions {
	currentCourses: readonly DeepReadonly<Course>[];
	courseId: string;
	currentWeek: number;
	totalWeeks?: AcademicWeekRange;
}

/** Removes one offering week; an empty week list means the whole academic range. */
export function deleteCourseForWeek(options: DeleteCourseForWeekOptions): Course[] | null {
	const { courseId, currentWeek, totalWeeks } = options;
	const target = options.currentCourses.find((entry) => entry.id === courseId);
	if (!target) return null;
	const weeks = resolveCourseWeeks(target, totalWeeks);
	if (!weeks.includes(currentWeek)) return null;
	const remaining = weeks.filter((week) => week !== currentWeek);
	return remaining.length === 0
		? options.currentCourses
				.filter((entry) => entry.id !== courseId)
				.map((entry) => cloneDomainValue<Course>(entry))
		: options.currentCourses.map((entry) => {
				const cloned = cloneDomainValue<Course>(entry);
				if (entry.id === courseId) cloned.weeks = remaining;
				return cloned;
			});
}
