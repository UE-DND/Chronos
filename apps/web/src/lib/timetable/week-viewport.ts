import {
	AcademicCalendarService,
	computeTimetableWeekLayout,
	type ReadonlyTimetable,
	type CalendarHoliday,
	type TimetableCourseDisplayModel,
	type TimetableGridModel,
	type TimetableWeekLayoutResult
} from '@chronos/core';

export interface WeekViewportInput {
	timetable: ReadonlyTimetable | null;
	holidays: readonly CalendarHoliday[];
	todayIso: string;
	displayedWeek: number;
	expandedSlotKeys: ReadonlySet<string>;
	viewportRadius?: number;
	academicCalendarService?: AcademicCalendarService;
}

export interface WeekViewportMaps {
	weekLayouts: Map<number, TimetableWeekLayoutResult>;
	weekGridModels: Map<number, TimetableGridModel>;
	weekCourseDisplayModels: Map<number, TimetableCourseDisplayModel[]>;
}

export class WeekLayoutCache {
	private cachedTimetable: ReadonlyTimetable | null = null;
	private cachedToday = '';
	private cachedExpandedKey = '';
	private cachedHolidaysKey = '';
	readonly layouts = new Map<number, TimetableWeekLayoutResult>();

	invalidateAll(): void {
		this.cachedTimetable = null;
		this.cachedToday = '';
		this.cachedExpandedKey = '';
		this.cachedHolidaysKey = '';
		this.layouts.clear();
	}

	syncScope(
		timetable: ReadonlyTimetable | null,
		todayIso: string,
		expandedKey: string,
		holidays: readonly CalendarHoliday[]
	): void {
		const holidaysKey = JSON.stringify(holidays);
		if (
			timetable != null &&
			timetable === this.cachedTimetable &&
			todayIso === this.cachedToday &&
			expandedKey === this.cachedExpandedKey &&
			holidaysKey === this.cachedHolidaysKey
		) {
			return;
		}
		this.layouts.clear();
		this.cachedTimetable = timetable;
		this.cachedToday = todayIso;
		this.cachedExpandedKey = expandedKey;
		this.cachedHolidaysKey = holidaysKey;
	}
}

export function createWeekLayoutCache(): WeekLayoutCache {
	return new WeekLayoutCache();
}

export function buildWeekViewport(
	input: WeekViewportInput,
	cache: WeekLayoutCache
): WeekViewportMaps {
	const {
		timetable,
		holidays,
		todayIso,
		displayedWeek,
		expandedSlotKeys,
		viewportRadius = 1,
		academicCalendarService = new AcademicCalendarService()
	} = input;

	cache.syncScope(timetable, todayIso, [...expandedSlotKeys].sort().join('|'), holidays);

	const weekLayouts = new Map<number, TimetableWeekLayoutResult>();
	const weekGridModels = new Map<number, TimetableGridModel>();
	const weekCourseDisplayModels = new Map<number, TimetableCourseDisplayModel[]>();
	if (!timetable) return { weekLayouts, weekGridModels, weekCourseDisplayModels };

	const { startWeek, endWeek } = timetable.academicConfig;
	const minWeek = Math.max(startWeek, displayedWeek - viewportRadius);
	const maxWeek = Math.min(endWeek, displayedWeek + viewportRadius);

	for (let week = minWeek; week <= maxWeek; week += 1) {
		let layout = cache.layouts.get(week);
		if (!layout) {
			layout = computeTimetableWeekLayout({
				timetable,
				holidays,
				displayedWeek: week,
				todayIso,
				expandedSlotKeys,
				academicCalendarService
			});
			cache.layouts.set(week, layout);
		}
		weekLayouts.set(week, layout);
		weekGridModels.set(week, layout.gridModel);
		weekCourseDisplayModels.set(week, layout.courseDisplayModels);
	}
	return { weekLayouts, weekGridModels, weekCourseDisplayModels };
}
