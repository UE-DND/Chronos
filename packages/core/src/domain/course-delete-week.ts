import type { Course } from './course';
import { cloneDomainValue } from './clone-domain-value';
import type { DeepReadonly } from '../types/readonly';

export interface DeleteCourseForWeekOptions {
	currentCourses: readonly DeepReadonly<Course>[];
	courseId: string;
	currentWeek: number;
	totalWeeks?: { startWeek: number; endWeek: number };
}

/** Removes one offering week; an empty week list means the whole academic range. */
export function deleteCourseForWeek(options: DeleteCourseForWeekOptions): Course[] | null {
	const { courseId, currentWeek, totalWeeks } = options;
	const target = options.currentCourses.find((entry) => entry.id === courseId);
	if (!target) return null;
	const start = totalWeeks?.startWeek ?? 1;
	const end = totalWeeks?.endWeek ?? 20;
	const weeks =
		target.weeks.length > 0
			? target.weeks
			: Array.from({ length: Math.max(1, end - start + 1) }, (_, index) => start + index);
	if (!weeks.includes(currentWeek)) return null;
	const remaining = weeks
		.filter((week) => week !== currentWeek)
		.sort((left, right) => left - right);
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
