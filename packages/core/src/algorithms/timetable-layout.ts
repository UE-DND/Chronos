import type { CalendarHoliday } from '../domain/timetable';
import type { ReadonlyTimetable } from '../types/state';
import {
	DEFAULT_USER_PREFERENCES,
	type CapsuleCornerStyle,
	type TimetableLayoutMode
} from '../domain/preferences';
import { AcademicCalendarService, formatWeekDateRange } from './calendar';
import { calculateTimetableGrid, type TimetableGridModel } from './grid';
import {
	buildTimetableCourseDisplayModels,
	type TimetableCourseDisplayModel
} from './display-models';
import { placeCapsules, type PlacedItem } from './capsule-layout';
import { COURSE_PALETTE_ENTRIES, type CoursePaletteEntry } from './palette';

export interface TimetableWeekInput {
	timetable: ReadonlyTimetable;
	holidays: readonly CalendarHoliday[];
	displayedWeek: number;
	todayIso: string;
	academicCalendarService?: AcademicCalendarService;
}

export interface TimetableWeekLayoutInput extends TimetableWeekInput {
	columnWidthPx?: number;
	expandedSlotKeys?: ReadonlySet<string>;
	layoutMode?: TimetableLayoutMode;
	capsuleCornerStyle?: CapsuleCornerStyle;
	coursePalette?: readonly CoursePaletteEntry[];
	paletteCourses?: readonly { name: string; color?: string }[];
}

export interface TimetableWeekModels {
	gridModel: TimetableGridModel;
	courseDisplayModels: TimetableCourseDisplayModel[];
}

export interface TimetableWeekLayoutResult extends TimetableWeekModels {
	placements: PlacedItem[];
	weekRangeText: string;
	isCurrentWeek: boolean;
	academicWeek: number;
}

// The live grid places capsules only once it knows the viewport and theme.
export function computeTimetableWeekModels({
	timetable,
	holidays,
	displayedWeek,
	todayIso,
	academicCalendarService
}: TimetableWeekInput): TimetableWeekModels {
	const gridModel = calculateTimetableGrid(todayIso, displayedWeek, timetable, holidays, {
		academicCalendarService
	});

	const visibleDaySet = new Set(gridModel.visibleDays.map((day) => day.dayOfWeek));
	const holidayMutedDayOfWeeks = new Set(
		gridModel.visibleDays.filter((day) => day.holiday).map((day) => day.dayOfWeek)
	);
	const courseDisplayModels = buildTimetableCourseDisplayModels(
		timetable,
		visibleDaySet,
		displayedWeek,
		holidayMutedDayOfWeeks
	);

	return { gridModel, courseDisplayModels };
}

/**
 * Computes complete timetable week layout in a single pure pipeline.
 * Evaluates grid geometry, visible courses, overlap placements and week ranges.
 */
export function computeTimetableWeekLayout(
	input: TimetableWeekLayoutInput
): TimetableWeekLayoutResult {
	const {
		timetable,
		holidays,
		displayedWeek,
		todayIso,
		columnWidthPx = 0,
		expandedSlotKeys = new Set<string>(),
		layoutMode = DEFAULT_USER_PREFERENCES.timetableLayoutMode,
		capsuleCornerStyle = DEFAULT_USER_PREFERENCES.capsuleCornerStyle,
		coursePalette = COURSE_PALETTE_ENTRIES,
		paletteCourses,
		academicCalendarService = new AcademicCalendarService()
	} = input;

	const academicWeek = academicCalendarService.calculateAcademicWeek(
		todayIso,
		timetable.academicConfig
	);
	const isCurrentWeek = displayedWeek === academicWeek;

	const { gridModel, courseDisplayModels } = computeTimetableWeekModels({
		timetable,
		holidays,
		displayedWeek,
		todayIso,
		academicCalendarService
	});

	const placements = placeCapsules({
		courseDisplayModels,
		visibleDays: gridModel.visibleDays,
		displayedPeriodCount: gridModel.displayedPeriodCount,
		columnWidthPx,
		expandedSlotKeys,
		layoutMode,
		capsuleCornerStyle,
		coursePalette,
		paletteCourses
	});

	const weekRangeText = formatWeekDateRange(
		timetable.academicConfig,
		displayedWeek,
		todayIso,
		timetable.viewPrefs,
		academicCalendarService
	);

	return {
		gridModel,
		courseDisplayModels,
		placements,
		weekRangeText,
		isCurrentWeek,
		academicWeek
	};
}
