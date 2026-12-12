import type { Course } from './course';
import type { DeepReadonly } from '../types/readonly';

export interface AcademicWeekRange {
	startWeek: number;
	endWeek: number;
}

export function resolveCourseWeeks(
	course: DeepReadonly<Course>,
	totalWeeks?: AcademicWeekRange
): number[] {
	if (course.weeks.length > 0) return [...course.weeks].sort((a, b) => a - b);
	const start = totalWeeks?.startWeek ?? 1;
	const end = totalWeeks?.endWeek ?? 20;
	return Array.from({ length: Math.max(1, end - start + 1) }, (_, i) => start + i);
}

function offeringMergeKey(course: Course): string {
	return JSON.stringify([
		course.name,
		course.teacher,
		course.location,
		course.dayOfWeek,
		course.startPeriod,
		course.endPeriod,
		course.remark ?? ''
	]);
}

const sortedWeeks = (weeks: readonly number[]): number[] => [...weeks].sort((a, b) => a - b);

const unionWeeks = (left: readonly number[], right: readonly number[]): number[] =>
	left.length === 0 || right.length === 0 ? [] : sortedWeeks([...new Set([...left, ...right])]);

const cloneOffering = (course: Course, weeks: number[]): Course => ({
	...course,
	weeks,
	...(course.customMetadata ? { customMetadata: { ...course.customMetadata } } : {})
});

/**
 * Merges offerings that share name, teacher, location, slot, and remark.
 * Explicit weeks stay explicit, even when they cover the academic range.
 * Empty `weeks` means every academic week. The first row in each group keeps its id
 * and relative position; the timetable is not re-sorted.
 */
export function mergeOfferingsWithIdentity(
	courses: readonly Course[],
	_totalWeeks?: AcademicWeekRange
): { courses: Course[]; canonicalIds: Map<string, string> } {
	const canonicalIds = new Map<string, string>();
	const indexByKey = new Map<string, number>();
	const result: Course[] = [];
	for (const course of courses) {
		const key = offeringMergeKey(course);
		const existingIndex = indexByKey.get(key);
		if (existingIndex === undefined) {
			indexByKey.set(key, result.length);
			result.push(cloneOffering(course, sortedWeeks(course.weeks)));
			canonicalIds.set(course.id, course.id);
			continue;
		}
		const existing = result[existingIndex];
		canonicalIds.set(course.id, existing.id);
		result[existingIndex] = cloneOffering(existing, unionWeeks(existing.weeks, course.weeks));
	}
	return { courses: result, canonicalIds };
}

export const mergeCompatibleOfferings = (
	courses: readonly Course[],
	totalWeeks?: AcademicWeekRange
): Course[] => mergeOfferingsWithIdentity(courses, totalWeeks).courses;
