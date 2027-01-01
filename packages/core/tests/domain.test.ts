import { describe, it, expect } from 'vite-plus/test';
import {
	createCourse,
	deriveWeekendViewPrefs,
	normalizeTimetableName,
	TIMETABLE_NAME_MAX_LENGTH,
	DEFAULT_TIMETABLE_NAME,
	PREFERENCE_STORAGE_KEYS
} from '../src/index';

describe('Domain Models in @chronos/core', () => {
	it('normalizes course name in createCourse', () => {
		const course = createCourse({
			id: 'c2',
			name: '【调】大学物理★',
			dayOfWeek: 2,
			startPeriod: 1,
			endPeriod: 2
		});

		expect(course.name).toBe('大学物理');
	});

	it('normalizes timetable name', () => {
		expect(normalizeTimetableName('  ')).toBe(DEFAULT_TIMETABLE_NAME);
		expect(normalizeTimetableName(' 2026春课表 ')).toBe('2026春课表');
		expect(normalizeTimetableName('x'.repeat(TIMETABLE_NAME_MAX_LENGTH + 10))).toBe(
			'x'.repeat(TIMETABLE_NAME_MAX_LENGTH)
		);
	});

	it('derives weekend view prefs from course occupancy', () => {
		const mk = (dayOfWeek: number) => ({ dayOfWeek });
		const saturdayOnly = deriveWeekendViewPrefs([mk(6)]);
		expect(saturdayOnly).toEqual({ showSaturday: true, showSunday: false });

		const sundayOnly = deriveWeekendViewPrefs([mk(7)]);
		expect(sundayOnly).toEqual({ showSaturday: false, showSunday: true });

		const both = deriveWeekendViewPrefs([mk(1), mk(6), mk(7)]);
		expect(both).toEqual({ showSaturday: true, showSunday: true });

		const weekdays = deriveWeekendViewPrefs([mk(1), mk(2), mk(3)]);
		expect(weekdays).toEqual({ showSaturday: false, showSunday: false });

		expect(deriveWeekendViewPrefs([])).toEqual({ showSaturday: false, showSunday: false });
	});

	it('provides standard PREFERENCE_STORAGE_KEYS', () => {
		expect(PREFERENCE_STORAGE_KEYS.wallpaperMaskEnabled).toBe(
			'chronos_preferences:wallpaper_mask_enabled'
		);
		expect(PREFERENCE_STORAGE_KEYS.hapticFeedbackEnabled).toBe(
			'chronos_preferences:haptic_feedback_enabled'
		);
		expect(PREFERENCE_STORAGE_KEYS.reduceMotionEnabled).toBe(
			'chronos_preferences:reduce_motion_enabled'
		);
		expect(PREFERENCE_STORAGE_KEYS.currentPeriodHighlightEnabled).toBe(
			'chronos_preferences:current_period_highlight_enabled'
		);
		expect(PREFERENCE_STORAGE_KEYS.currentTimetableId).toBe(
			'chronos_preferences:current_timetable_id'
		);
	});
});
