import { describe, expect, it } from 'vite-plus/test';
import { createCourse, createTimetable } from '@chronos/core';
import { createWeekPlacements, createWeekViewport } from './week-viewport';

const timetable = createTimetable({
	id: 'tt-viewport',
	name: 'Viewport Test',
	academicConfig: {
		termStartDate: '2026-03-02',
		startWeek: 1,
		endWeek: 20,
		periodTimes: [{ index: 1, startTime: '08:00', endTime: '08:45' }]
	},
	courses: [
		createCourse({
			id: 'c-1',
			name: '数据结构',
			dayOfWeek: 1,
			startPeriod: 1,
			endPeriod: 1,
			weeks: [2, 3]
		})
	]
});

describe('timetable week viewport', () => {
	it('reuses a visited week after a jump and keeps each week’s course visibility separate', () => {
		const week = createWeekViewport({ timetable, todayIso: '2026-03-09', holidays: [] });
		const second = week(2);
		expect(second.gridModel.visibleDays[0]).toMatchObject({ date: '2026-03-09', isToday: true });
		expect(second.courseDisplayModels.map((item) => item.course.id)).toEqual(['c-1']);
		expect(week(20).courseDisplayModels).toEqual([]);
		expect(week(2)).toBe(second);
	});

	it('applies and revokes a calendar contribution without changing the timetable', () => {
		const scope = { timetable, todayIso: '2026-03-09' };
		const holiday = { date: '2026-03-09', label: 'Holiday' };
		const withHoliday = createWeekViewport({ ...scope, holidays: [holiday] });
		expect(withHoliday(2).gridModel.visibleDays[0]?.holiday).toEqual(holiday);
		expect(withHoliday(2).courseDisplayModels[0]?.isHolidayMuted).toBe(true);
		expect(withHoliday(3).courseDisplayModels[0]).not.toHaveProperty('isHolidayMuted');
		const withoutHoliday = createWeekViewport({ ...scope, holidays: [] });
		expect(withoutHoliday(2).gridModel.visibleDays[0]).not.toHaveProperty('holiday');
		expect(withoutHoliday(2).courseDisplayModels[0]).not.toHaveProperty('isHolidayMuted');
	});

	it('reuses unchanged cards but updates touching corners, holiday muting and future badges', () => {
		const monday = timetable.courses[0];
		const courses = [
			{ ...monday, weeks: [1, 2, 3, 4] },
			{ ...monday, id: 'tue', dayOfWeek: 2, weeks: [1] },
			{ ...monday, id: 'fri', dayOfWeek: 5, weeks: [1, 2, 4] }
		];
		const week = createWeekViewport({
			timetable: {
				...timetable,
				courses,
				viewPrefs: { ...timetable.viewPrefs, showNonCurrentWeekCourses: true }
			},
			todayIso: '2026-03-02',
			holidays: [{ date: '2026-03-16', label: 'Holiday' }]
		});
		const place = createWeekPlacements({
			capsuleCornerStyle: 'pill',
			columnWidthPx: 60,
			paletteCourses: courses,
			expandedSlotKeys: new Set()
		});
		const preview = (n: number, scrubbing = true) =>
			place(week(n).courseDisplayModels, week(n).gridModel.visibleDays, scrubbing);
		const cards = (n: number) => preview(n, false).items;
		const first = cards(1);
		const second = cards(2);
		expect(first[0].corners.topRight).toBe(false);
		expect(second[0].corners.topRight).toBe(true);
		expect(second[1]).toBe(first[2]);
		const active = preview(2);
		expect(active.items.filter((item) => active.visible?.has(item))).toEqual(second);
		expect(preview(1).items).toEqual(first);
		expect(cards(3)).toMatchObject([
			{ displayModel: { isHolidayMuted: true } },
			{ badgeLabel: '非本周' }
		]);
		expect(cards(4)).toBe(second);
	});
});
