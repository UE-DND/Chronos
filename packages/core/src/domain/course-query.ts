import type { Course } from './course';
import type { CourseQueryFilter } from '../types/course-query';

const norm = (value: string): string => value.trim().toLowerCase();

export function matchesCourseQuery(course: Course, filter: CourseQueryFilter = {}): boolean {
	const { dayOfWeek, week, location, nameContains, teacherContains } = filter;
	if (dayOfWeek !== undefined) {
		const days = Array.isArray(dayOfWeek) ? dayOfWeek : [dayOfWeek];
		if (!days.includes(course.dayOfWeek)) return false;
	}
	if (week !== undefined && course.weeks.length > 0 && !course.weeks.includes(week)) return false;
	if (location !== undefined) {
		const loc = norm(course.location);
		if (typeof location === 'string' && loc !== norm(location)) return false;
		if (typeof location !== 'string') {
			if (location.exact !== undefined && loc !== norm(location.exact)) return false;
			if (location.contains !== undefined && !loc.includes(norm(location.contains))) return false;
		}
	}
	if (nameContains !== undefined && !norm(course.name).includes(norm(nameContains))) return false;
	if (teacherContains !== undefined && !norm(course.teacher).includes(norm(teacherContains)))
		return false;
	return true;
}
