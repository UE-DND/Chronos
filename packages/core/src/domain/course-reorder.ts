import type { Course } from './course';
import { cloneDomainValue } from './clone-domain-value';
import {
	mergeOfferingsWithIdentity,
	resolveCourseWeeks,
	type AcademicWeekRange
} from './course-merge';
import type { DeepReadonly } from '../types/readonly';

export interface RearrangeCourseOptions {
	currentCourses: readonly DeepReadonly<Course>[];
	draggedCourseId: string;
	targetDayOfWeek: number;
	targetStartPeriod: number;
	currentWeek?: number;
	totalWeeks?: AcademicWeekRange;
	displayedPeriodCount: number;
}

/**
 * Calculates updated courses list when a course is moved or swapped to a new day and period.
 * Only affects the specified currentWeek without mutating other weeks' schedules.
 * Returns null if no changes are required (e.g. dropped on the same slot).
 */
export function rearrangeCourseSchedule(
	options: RearrangeCourseOptions
): { courses: Course[]; movedCourse: Course } | null {
	const {
		currentCourses: inputCourses,
		draggedCourseId,
		targetDayOfWeek,
		targetStartPeriod,
		currentWeek,
		totalWeeks,
		displayedPeriodCount
	} = options;
	const draggedIndex = inputCourses.findIndex((c) => c.id === draggedCourseId);
	if (draggedIndex === -1) return null;

	const rawDragged = inputCourses[draggedIndex];
	const span = Math.max(1, rawDragged.endPeriod - rawDragged.startPeriod + 1);
	const clampedStart = Math.max(1, Math.min(targetStartPeriod, displayedPeriodCount - span + 1));
	const clampedEnd = clampedStart + span - 1;
	if (rawDragged.dayOfWeek === targetDayOfWeek && rawDragged.startPeriod === clampedStart)
		return null;

	const draggedWeeks = currentWeek != null ? resolveCourseWeeks(rawDragged, totalWeeks) : null;
	if (draggedWeeks && !draggedWeeks.includes(currentWeek!)) return null;

	const currentCourses = inputCourses.map((course) => cloneDomainValue<Course>(course));
	const dragged = currentCourses[draggedIndex];
	const targetSlot = {
		dayOfWeek: targetDayOfWeek,
		startPeriod: clampedStart,
		endPeriod: clampedEnd
	};

	let movedId = dragged.id;
	let candidates: Course[];
	if (!draggedWeeks || draggedWeeks.length <= 1) {
		const weekPatch = draggedWeeks ? { weeks: [currentWeek!] } : {};
		candidates = currentCourses.map((c) =>
			c.id === dragged.id ? { ...c, ...targetSlot, ...weekPatch } : c
		);
	} else {
		movedId = `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
		candidates = [
			...currentCourses.map((c) =>
				c.id === dragged.id ? { ...c, weeks: draggedWeeks.filter((w) => w !== currentWeek) } : c
			),
			{ ...dragged, id: movedId, ...targetSlot, weeks: [currentWeek!] }
		];
	}

	const { courses, canonicalIds } = mergeOfferingsWithIdentity(candidates, totalWeeks);
	const movedCourse = courses.find((course) => course.id === canonicalIds.get(movedId))!;
	return { courses, movedCourse };
}
