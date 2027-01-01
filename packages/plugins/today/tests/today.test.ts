import { describe, it, expect } from 'vite-plus/test';
import {
	createCourse,
	createTimetable,
	type CourseQueryHit,
	type ChronosContext,
	type CalendarHoliday,
	sortCourseHits
} from '@chronos/core';
import {
	attachCourseStatuses,
	queryTodayCourses,
	resolveCourseTimeStatus,
	resolveMinutesUntilCourseStart,
	resolvePeriodTimeRange
} from '../src/today-courses';

describe('today-courses', () => {
	it('excludes only holiday timetables in active and all scopes and restores cleared dates', async () => {
		const main = createTimetable({
			id: 'main',
			name: 'Main',
			academicConfig: {
				termStartDate: '2026-03-02',
				startWeek: 1,
				endWeek: 20,
				periodTimes: [{ index: 1, startTime: '08:00', endTime: '08:45' }]
			}
		});
		main.courses = [
			createCourse({ id: 'main', name: 'Main', dayOfWeek: 1, startPeriod: 1, endPeriod: 1 })
		];
		const other = createTimetable({ ...main, id: 'other' });
		const calendar = new Map<string, CalendarHoliday[]>([
			['main', [{ date: '2026-03-02', label: '休息日' }]]
		]);
		const storage = {
			listTimetables: async () => [main, other],
			getTimetable: async (id: string) => (id === main.id ? main : other)
		} as unknown as ChronosContext['query'];
		const query = (scope: 'active' | 'all') =>
			queryTodayCourses(storage, {
				todayIso: '2026-03-02',
				scope,
				timetable: main,
				getHolidays: (entry) => calendar.get(entry.id) ?? []
			});
		expect(await query('active')).toEqual([]);
		expect((await query('all')).map((hit) => hit.timetableId)).toEqual(['other']);
		calendar.set('other', calendar.get('main')!);
		expect(await query('all')).toEqual([]);
		calendar.delete('main');
		expect((await query('active')).map((hit) => hit.timetableId)).toEqual(['main']);
	});
	const periodTimes = [
		{ index: 1, startTime: '08:00', endTime: '08:45' },
		{ index: 2, startTime: '08:55', endTime: '09:40' },
		{ index: 3, startTime: '10:00', endTime: '10:45' }
	];

	it('resolvePeriodTimeRange returns start and end times for a period span', () => {
		expect(resolvePeriodTimeRange(periodTimes, 1, 2)).toEqual({
			startTime: '08:00',
			endTime: '09:40'
		});
		expect(resolvePeriodTimeRange(periodTimes, 3, 3)).toEqual({
			startTime: '10:00',
			endTime: '10:45'
		});
		expect(resolvePeriodTimeRange(periodTimes, 9, 9)).toBeNull();
	});

	it('sortCourseHits orders by start period then end period', () => {
		const hits: CourseQueryHit[] = [
			{
				timetableId: 't1',
				timetableName: 'A',
				course: createCourse({
					id: 'c2',
					name: 'B',
					dayOfWeek: 1,
					startPeriod: 3,
					endPeriod: 3
				})
			},
			{
				timetableId: 't1',
				timetableName: 'A',
				course: createCourse({
					id: 'c1',
					name: 'A',
					dayOfWeek: 1,
					startPeriod: 1,
					endPeriod: 2
				})
			}
		];

		expect(sortCourseHits(hits, 'zh-cn').map((hit) => hit.course.id)).toEqual(['c1', 'c2']);
	});

	it('sortCourseHits collates same-period names using the active locale', () => {
		const hits: CourseQueryHit[] = ['张', '李'].map((name) => ({
			timetableId: 't1',
			timetableName: 'A',
			course: createCourse({ id: name, name, dayOfWeek: 1, startPeriod: 1, endPeriod: 1 })
		}));

		expect(sortCourseHits(hits, 'zh-cn').map((hit) => hit.course.name)).toEqual(['李', '张']);
		expect(sortCourseHits(hits, 'en').map((hit) => hit.course.name)).toEqual(['张', '李']);
	});

	it('resolveCourseTimeStatus marks preparing courses within reminder window', () => {
		const preparing = createCourse({
			id: 'prep',
			name: 'Preparing',
			dayOfWeek: 1,
			startPeriod: 3,
			endPeriod: 3
		});

		const nowMinutes = 9 * 60 + 30;
		expect(resolveCourseTimeStatus(preparing, periodTimes, nowMinutes, 2, 30)).toBe('preparing');
		expect(resolveCourseTimeStatus(preparing, periodTimes, nowMinutes, 2, 29)).toBe('upcoming');
		expect(resolveCourseTimeStatus(preparing, periodTimes, nowMinutes, 2, 0)).toBe('upcoming');
	});

	it('resolveMinutesUntilCourseStart returns minutes before class starts', () => {
		const course = createCourse({
			id: 'c1',
			name: 'Math',
			dayOfWeek: 1,
			startPeriod: 3,
			endPeriod: 3
		});

		expect(resolveMinutesUntilCourseStart(course, periodTimes, 9 * 60 + 30)).toBe(30);
		expect(resolveMinutesUntilCourseStart(course, periodTimes, 10 * 60)).toBeNull();
	});

	it('resolveCourseTimeStatus marks current, past, and upcoming courses', () => {
		const upcoming = createCourse({
			id: 'u',
			name: 'Upcoming',
			dayOfWeek: 1,
			startPeriod: 3,
			endPeriod: 3
		});
		const current = createCourse({
			id: 'c',
			name: 'Current',
			dayOfWeek: 1,
			startPeriod: 2,
			endPeriod: 2
		});
		const past = createCourse({
			id: 'p',
			name: 'Past',
			dayOfWeek: 1,
			startPeriod: 1,
			endPeriod: 1
		});

		const nowMinutes = 9 * 60;
		expect(resolveCourseTimeStatus(upcoming, periodTimes, nowMinutes, 2)).toBe('upcoming');
		expect(resolveCourseTimeStatus(current, periodTimes, nowMinutes, 2)).toBe('current');
		expect(resolveCourseTimeStatus(past, periodTimes, nowMinutes, 2)).toBe('past');
	});

	it('attachCourseStatuses returns sorted entries with status', () => {
		const hits: CourseQueryHit[] = [
			{
				timetableId: 't1',
				timetableName: 'A',
				course: createCourse({
					id: 'c2',
					name: 'Later',
					dayOfWeek: 1,
					startPeriod: 3,
					endPeriod: 3
				})
			},
			{
				timetableId: 't1',
				timetableName: 'A',
				course: createCourse({
					id: 'c1',
					name: 'Earlier',
					dayOfWeek: 1,
					startPeriod: 1,
					endPeriod: 1
				})
			}
		];

		const entries = attachCourseStatuses(
			hits.map((hit) => ({ ...hit, periodTimes })),
			9 * 60 + 30,
			30,
			'zh-cn'
		);
		expect(entries.map((entry) => entry.hit.course.id)).toEqual(['c1', 'c2']);
		expect(entries[0]?.status).toBe('past');
		expect(entries[1]?.status).toBe('preparing');
		expect(entries[1]?.minutesUntilStart).toBe(30);
	});

	it('queryTodayCourses projects the active timetable without reading raw storage', async () => {
		const timetable = createTimetable({
			id: 't1',
			name: 'Main',
			academicConfig: {
				termStartDate: '2026-03-02',
				startWeek: 1,
				endWeek: 20,
				periodTimes: [{ index: 1, startTime: '08:00', endTime: '08:45' }]
			},
			courses: [
				createCourse({
					id: 'today',
					name: 'Today course',
					dayOfWeek: 1,
					startPeriod: 1,
					endPeriod: 1,
					weeks: [1]
				})
			]
		});

		const storage = {} as ChronosContext['query'];

		const hits = await queryTodayCourses(storage, {
			getHolidays: () => [],
			todayIso: '2026-03-02',
			scope: 'active',
			timetable
		});

		expect(hits.map(({ course }) => course.id)).toEqual(['today']);
	});

	it('queryTodayCourses uses each timetable semester and period configuration in all scope', async () => {
		const make = (id: string, termStartDate: string, weeks: number[]) =>
			createTimetable({
				id,
				name: id,
				academicConfig: {
					termStartDate,
					startWeek: 1,
					endWeek: 20,
					periodTimes: [{ index: 1, startTime: '08:00', endTime: '08:45' }]
				},
				courses: [createCourse({ id, name: id, dayOfWeek: 1, startPeriod: 1, endPeriod: 1, weeks })]
			});
		const entries = [
			make('t1', '2026-03-02', [1]),
			make('t2', '2026-02-23', [2]),
			make('future', '2026-09-01', [1])
		];
		const storage = {
			listTimetables: async () => entries,
			getTimetable: async (id: string) => entries.find((entry) => entry.id === id) ?? null
		} as unknown as ChronosContext['query'];
		const hits = await queryTodayCourses(storage, {
			getHolidays: () => [],
			todayIso: '2026-03-02',
			scope: 'all',
			timetable: entries[0]!
		});
		expect(hits.map((hit) => hit.timetableId)).toEqual(['t1', 't2']);
	});

	it('queryTodayCourses returns empty array without timetable', async () => {
		const storage = {} as ChronosContext['query'];

		const hits = await queryTodayCourses(storage, {
			getHolidays: () => [],
			todayIso: '2026-03-02',
			scope: 'active',
			timetable: null
		});

		expect(hits).toEqual([]);
	});
});
