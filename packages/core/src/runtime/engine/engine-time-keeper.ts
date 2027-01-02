import { AcademicCalendarService } from '../../algorithms/calendar';
import { todayIsoDate } from '../../algorithms/date';
import {
	createDayClock,
	currentTimeMinutes,
	findCurrentPeriodIndex,
	parsePeriodRanges,
	type DayClockHandle
} from '../../algorithms/period-clock';
import type { ReadonlyTimetable } from '../../types/state';
import type { EventPipeline } from '../event-pipeline';

/** Manages academic calendar time ticks and day-boundary scheduling. */
export class EngineTimeKeeper {
	private dayClock: DayClockHandle | null = null;
	private frozenNow: Date | null = null;
	private readonly calendarService = new AcademicCalendarService();
	activeWeek = 1;
	currentPeriodIndex: number | null = null;

	constructor(
		private readonly events: EventPipeline,
		private readonly getCurrentTimetable: () => ReadonlyTimetable | null
	) {}

	now(): Date {
		return this.frozenNow ? new Date(this.frozenNow.getTime()) : new Date();
	}

	isFrozen(): boolean {
		return this.frozenNow !== null;
	}

	setVirtualNow(now: Date | null): void {
		this.frozenNow = now ? new Date(now.getTime()) : null;
		if (this.frozenNow) {
			this.dayClock?.dispose();
			this.dayClock = null;
		} else {
			this.start();
		}
		this.updateTime();
	}

	start(): void {
		this.dayClock?.dispose();
		this.dayClock = null;
		if (this.frozenNow) return;
		this.dayClock = createDayClock({ onTick: (now) => this.updateTime(now) });
	}

	refreshSystemTime(): void {
		if (this.frozenNow) return;
		this.updateTime();
		this.reschedule();
	}
	reschedule(): void {
		this.dayClock?.reschedule();
	}

	updateTime(now = this.now()): void {
		const todayIso = todayIsoDate(now);
		const academicConfig = this.getCurrentTimetable()?.academicConfig;

		const currentWeek = academicConfig
			? this.calendarService.calculateAcademicWeek(todayIso, academicConfig)
			: 1;

		const currentPeriod =
			academicConfig?.periodTimes && academicConfig.periodTimes.length > 0
				? findCurrentPeriodIndex(
						parsePeriodRanges(academicConfig.periodTimes),
						currentTimeMinutes(now),
						'withinDay'
					)
				: null;

		this.activeWeek = currentWeek;
		this.currentPeriodIndex = currentPeriod;

		this.events.emit('time:tick', {
			currentWeek,
			currentPeriod,
			now,
			todayIso,
			frozen: this.frozenNow !== null
		});
	}

	dispose(): void {
		this.dayClock?.dispose();
		this.dayClock = null;
	}
}
