import type { AcademicConfig, TimetableViewPrefs } from '../domain/timetable';
import type { DeepReadonly } from '../types/readonly';
import {
	addDays,
	addWeeks,
	currentWeekMonday,
	dayOfWeekFromIso,
	formatCompactDate,
	formatIsoDate,
	isBefore,
	parseIsoDate,
	previousOrSameMonday,
	weeksBetween
} from './date';

export class AcademicCalendarService {
	normalizeTermStartDate(raw: string, referenceDate: string): string {
		const fallback = currentWeekMonday(referenceDate);
		if (!raw.trim()) {
			return fallback;
		}
		try {
			const isoParsed = parseIsoDate(raw);
			return formatIsoDate(previousOrSameMonday(isoParsed));
		} catch {
			const termParsed = this.inferTermStartDateFromTermName(raw);
			return termParsed ? formatIsoDate(previousOrSameMonday(termParsed)) : fallback;
		}
	}

	inferTermStartDateFromTermName(termName: string): Date | null {
		const match = /(20\d{2})\D+(20\d{2})[^\d]*([12])/.exec(termName);
		if (!match) return null;
		const year1 = Number.parseInt(match[1], 10);
		const year2 = Number.parseInt(match[2], 10);
		return match[3] === '1'
			? new Date(Date.UTC(year1, 8, 1, 12))
			: new Date(Date.UTC(year2, 2, 1, 12));
	}

	calculateAcademicWeek(
		today: string,
		academicConfig?: DeepReadonly<AcademicConfig> | null
	): number {
		const configured = academicConfig ?? {
			termStartDate: '',
			startWeek: 1,
			endWeek: 20,
			periodTimes: []
		};
		const termStart = parseIsoDate(this.normalizeTermStartDate(configured.termStartDate, today));
		const todayDate = parseIsoDate(today);

		if (isBefore(todayDate, termStart)) {
			return configured.startWeek;
		}

		const weeks = weeksBetween(termStart, todayDate);
		return Math.min(configured.startWeek + weeks, configured.endWeek);
	}

	resolveWeekStart(
		academicConfig: DeepReadonly<AcademicConfig>,
		week: number,
		referenceDate: string
	): string {
		const termStart = parseIsoDate(
			this.normalizeTermStartDate(academicConfig.termStartDate, referenceDate)
		);
		return formatIsoDate(addWeeks(termStart, week - academicConfig.startWeek));
	}

	resolveCourseDate(
		academicConfig: DeepReadonly<AcademicConfig>,
		week: number,
		dayOfWeek: number,
		referenceDate: string
	): string {
		const weekStart = parseIsoDate(this.resolveWeekStart(academicConfig, week, referenceDate));
		return formatIsoDate(addDays(weekStart, dayOfWeek - 1));
	}
}

const fallbackAcademicConfig: AcademicConfig = {
	termStartDate: '',
	startWeek: 1,
	endWeek: 20,
	periodTimes: []
};

export function formatShortDate(iso: string): string {
	return formatCompactDate(iso);
}

/** Adds temporary weekend columns only to today's natural week, without changing saved preferences. */
export function resolveEffectiveWeekendViewPrefs(
	viewPrefs: Partial<Pick<TimetableViewPrefs, 'showSaturday' | 'showSunday'>> | undefined | null,
	today: string,
	weekStartIso: string
): Pick<TimetableViewPrefs, 'showSaturday' | 'showSunday'> {
	const currentDay = weekStartIso === currentWeekMonday(today) ? dayOfWeekFromIso(today) : 0;
	return {
		showSaturday: Boolean(viewPrefs?.showSaturday) || currentDay >= 6,
		showSunday: Boolean(viewPrefs?.showSunday) || currentDay === 7
	};
}

export function formatWeekDateRange(
	academicConfig: DeepReadonly<AcademicConfig> | undefined | null,
	week: number,
	today: string,
	viewPrefs?: { showSaturday?: boolean; showSunday?: boolean } | null,
	calendarService: AcademicCalendarService = new AcademicCalendarService()
): string {
	const config = academicConfig ?? fallbackAcademicConfig;
	const startIso = calendarService.resolveWeekStart(config, week, today);
	const effectivePrefs = resolveEffectiveWeekendViewPrefs(viewPrefs, today, startIso);
	let days = 5;
	if (effectivePrefs.showSunday) days = 7;
	else if (effectivePrefs.showSaturday) days = 6;
	const startDate = parseIsoDate(startIso);
	const endDate = addDays(startDate, days - 1);
	return `${formatCompactDate(startIso)} - ${formatCompactDate(formatIsoDate(endDate))}`;
}
