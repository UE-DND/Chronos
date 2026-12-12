import {
	type Course,
	type CourseQueryHit,
	type ChronosContext,
	type CalendarHoliday,
	type PeriodTime,
	type ReadonlyTimetable,
	type DeepReadonly,
	type ParsedPeriodRange,
	findCurrentPeriodIndex,
	parsePeriodRanges,
	queryTimetableCoursesForDate,
	sortCourseHits
} from '@chronos/core';
import type { TodayScope } from './constants';

export type { TodayScope };

export type CourseTimeStatus = 'past' | 'current' | 'preparing' | 'upcoming';

export interface TodayCourseHit extends CourseQueryHit {
	periodTimes: readonly PeriodTime[];
}

export interface TodayCourseEntry {
	hit: CourseQueryHit;
	timeRange: ReturnType<typeof resolvePeriodTimeRange>;
	status: CourseTimeStatus;
	minutesUntilStart: number | null;
}

export function resolvePeriodTimeRange(
	periodTimes: readonly PeriodTime[],
	startPeriod: number,
	endPeriod: number
): { startTime: string; endTime: string } | null {
	const start = periodTimes.find((period) => period.index === startPeriod);
	const end = periodTimes.find((period) => period.index === endPeriod);
	return start && end ? { startTime: start.startTime, endTime: end.endTime } : null;
}

export function resolveMinutesUntilCourseStart(
	course: DeepReadonly<Course>,
	periodTimes: readonly PeriodTime[],
	nowMinutes: number,
	ranges: readonly ParsedPeriodRange[] = parsePeriodRanges(periodTimes)
): number | null {
	const start = ranges.find((period) => period.index === course.startPeriod);
	return start && nowMinutes < start.startMinutes ? start.startMinutes - nowMinutes : null;
}

export function resolveCourseTimeStatus(
	course: DeepReadonly<Course>,
	periodTimes: readonly PeriodTime[],
	nowMinutes: number,
	currentPeriodIndex: number | null,
	prepareReminderMinutes = 0,
	ranges: readonly ParsedPeriodRange[] = parsePeriodRanges(periodTimes)
): CourseTimeStatus {
	const start = ranges.find((period) => period.index === course.startPeriod);
	const end = ranges.find((period) => period.index === course.endPeriod);
	if (start && end) {
		if (nowMinutes > end.endMinutes) return 'past';
		if (nowMinutes >= start.startMinutes) return 'current';
		return prepareReminderMinutes > 0 && start.startMinutes - nowMinutes <= prepareReminderMinutes
			? 'preparing'
			: 'upcoming';
	}
	if (currentPeriodIndex == null) return 'upcoming';
	if (course.endPeriod < currentPeriodIndex) return 'past';
	return course.startPeriod <= currentPeriodIndex && course.endPeriod >= currentPeriodIndex
		? 'current'
		: 'upcoming';
}

export function attachCourseStatuses(
	hits: TodayCourseHit[],
	nowMinutes: number,
	prepareReminderMinutes: number,
	locale: string
): TodayCourseEntry[] {
	return sortCourseHits(hits, locale).map((hit) => {
		const ranges = parsePeriodRanges(hit.periodTimes);
		return {
			hit,
			timeRange: resolvePeriodTimeRange(
				hit.periodTimes,
				hit.course.startPeriod,
				hit.course.endPeriod
			),
			status: resolveCourseTimeStatus(
				hit.course,
				hit.periodTimes,
				nowMinutes,
				findCurrentPeriodIndex(ranges, nowMinutes),
				prepareReminderMinutes,
				ranges
			),
			minutesUntilStart: resolveMinutesUntilCourseStart(
				hit.course,
				hit.periodTimes,
				nowMinutes,
				ranges
			)
		};
	});
}

export async function queryTodayCourses(
	storage: ChronosContext['query'],
	options: {
		todayIso: string;
		scope: TodayScope;
		timetable: ReadonlyTimetable | null;
		getHolidays: (timetable: ReadonlyTimetable) => readonly CalendarHoliday[];
	}
): Promise<TodayCourseHit[]> {
	const { todayIso, scope, timetable, getHolidays } = options;
	if (!timetable) return [];

	const query = (entry: ReadonlyTimetable): TodayCourseHit[] =>
		queryTimetableCoursesForDate(entry, todayIso, getHolidays(entry)).map((hit) => ({
			...hit,
			periodTimes: entry.academicConfig.periodTimes
		}));
	if (scope === 'active') return query(timetable);
	const summaries = await storage.listTimetables();
	const entries = await Promise.all(summaries.map((summary) => storage.getTimetable(summary.id)));
	return entries.flatMap((entry) => (entry ? query(entry) : []));
}
