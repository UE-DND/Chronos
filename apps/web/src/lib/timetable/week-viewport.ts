import {
	computeTimetableWeekModels,
	placeCapsules,
	type PlaceCapsulesInput,
	type PlacedItem,
	type TimetableWeekInput,
	type TimetableWeekModels
} from '@chronos/core';

/** One cache per timetable, date and holiday snapshot. Only mounted weeks request models. */
export function createWeekViewport(input: Omit<TimetableWeekInput, 'displayedWeek'>) {
	const weeks = new Map<number, TimetableWeekModels>();
	let periods: TimetableWeekModels['gridModel']['periods'] | undefined;
	return (displayedWeek: number): TimetableWeekModels => {
		let models = weeks.get(displayedWeek);
		if (!models) {
			models = computeTimetableWeekModels({ ...input, displayedWeek });
			periods ??= models.gridModel.periods;
			models.gridModel.periods = periods;
			weeks.set(displayedWeek, models);
		}
		return models;
	};
}

type WeekCourses = TimetableWeekModels['courseDisplayModels'];
type Columns = PlaceCapsulesInput['visibleDays'];

function matches(courses: WeekCourses, days: Columns, oldCourses: WeekCourses, oldDays: Columns) {
	return (
		days.length === oldDays.length &&
		days.every((day, i) => day.dayOfWeek === oldDays[i].dayOfWeek) &&
		courses.length === oldCourses.length &&
		courses.every((model, i) => {
			const other = oldCourses[i];
			return (
				model.course.id === other.course.id &&
				model.isInDisplayedWeek === other.isInDisplayedWeek &&
				model.isHolidayMuted === other.isHolidayMuted
			);
		})
	);
}

/** Keep the common weekly / alternating schedules hot within one timetable and layout. */
export function createWeekPlacements(
	layout: Omit<PlaceCapsulesInput, 'courseDisplayModels' | 'visibleDays'>
) {
	const recent: { courses: WeekCourses; days: Columns; items: PlacedItem[] }[] = [];
	let pooled: { first: PlacedItem[]; second: PlacedItem[] } | undefined;
	function resolve(courses: WeekCourses, days: Columns) {
		for (const entry of recent) {
			if (matches(courses, days, entry.courses, entry.days)) return entry.items;
		}
		const items = placeCapsules({ ...layout, courseDisplayModels: courses, visibleDays: days });
		const previous = recent[0]?.items;
		if (previous) {
			const byKey = new Map(previous.map((item) => [item.key, item]));
			for (const [i, item] of items.entries()) {
				const old = byKey.get(item.key);
				if (old && samePlacement(old, item)) items[i] = old;
			}
		}
		pooled = undefined;
		recent.unshift({ courses, days, items });
		if (recent.length > 2) recent.pop();
		return items;
	}
	return (courses: WeekCourses, days: Columns, scrubbing: boolean) => {
		const items = resolve(courses, days);
		if (!scrubbing || recent.length < 2) return { items, visible: null };
		// Keep alternating cards mounted in stable slots. An item present in
		// both weeks must use the active week's badge, corners and geometry.
		if (!pooled) {
			const first = new Map(recent[1].items.map((item) => [item.key, item]));
			const second = new Map(first);
			for (const item of recent[0].items) {
				if (!first.has(item.key)) first.set(item.key, item);
				second.set(item.key, item);
			}
			pooled = { first: [...first.values()], second: [...second.values()] };
		}
		return {
			items: items === recent[1].items ? pooled.first : pooled.second,
			visible: new Set(items)
		};
	};
}

// The timetable, type scale, viewport and palette are fixed for the lifetime of the cache.
function samePlacement(a: PlacedItem, b: PlacedItem) {
	return (
		a.kind === 'course' &&
		b.kind === 'course' &&
		a.displayModel.isInDisplayedWeek === b.displayModel.isInDisplayedWeek &&
		a.displayModel.isHolidayMuted === b.displayModel.isHolidayMuted &&
		a.geometry.leftPercent === b.geometry.leftPercent &&
		a.geometry.widthPercent === b.geometry.widthPercent &&
		a.corners.topLeft === b.corners.topLeft &&
		a.corners.topRight === b.corners.topRight &&
		a.corners.bottomLeft === b.corners.bottomLeft &&
		a.corners.bottomRight === b.corners.bottomRight
	);
}
