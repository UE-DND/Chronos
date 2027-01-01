import {
	computeTimetableWeekModels,
	type TimetableWeekInput,
	type TimetableWeekModels
} from '@chronos/core';

/** One cache per timetable, date and holiday snapshot. Only mounted weeks request models. */
export function createWeekViewport(input: Omit<TimetableWeekInput, 'displayedWeek'>) {
	const weeks = new Map<number, TimetableWeekModels>();
	return (displayedWeek: number): TimetableWeekModels => {
		let models = weeks.get(displayedWeek);
		if (!models) {
			models = computeTimetableWeekModels({ ...input, displayedWeek });
			weeks.set(displayedWeek, models);
		}
		return models;
	};
}
