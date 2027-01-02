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

const MAX_CACHED_WEEKS = 24;

/** Keep weekly schedules hot within one timetable and layout, and pool cards during scrubbing. */
export function createWeekPlacements(
	layout: Omit<PlaceCapsulesInput, 'courseDisplayModels' | 'visibleDays'>
) {
	const recent: { courses: WeekCourses; days: Columns; items: PlacedItem[] }[] = [];
	const reusableByKey = new Map<string, PlacedItem[]>();
	let scrubPool: Map<string, PlacedItem> | null = null;
	let lastScrubItems: PlacedItem[] | null = null;
	let lastScrubResult: { items: PlacedItem[]; visible: Set<PlacedItem> } | null = null;

	function internItems(items: PlacedItem[]): void {
		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			const existingList = reusableByKey.get(item.key);
			if (existingList) {
				const match = existingList.find((old) => samePlacement(old, item));
				if (match) {
					items[i] = match;
					continue;
				}
				existingList.push(item);
			} else {
				reusableByKey.set(item.key, [item]);
			}
		}
	}

	function resolve(courses: WeekCourses, days: Columns) {
		for (let i = 0; i < recent.length; i++) {
			const entry = recent[i];
			if (matches(courses, days, entry.courses, entry.days)) {
				if (i > 0) {
					recent.splice(i, 1);
					recent.unshift(entry);
				}
				return entry.items;
			}
		}
		const items = placeCapsules({ ...layout, courseDisplayModels: courses, visibleDays: days });
		internItems(items);
		recent.unshift({ courses, days, items });
		if (recent.length > MAX_CACHED_WEEKS) recent.pop();
		return items;
	}

	return (courses: WeekCourses, days: Columns, scrubbing: boolean) => {
		const items = resolve(courses, days);
		if (!scrubbing) {
			scrubPool = null;
			lastScrubItems = null;
			lastScrubResult = null;
			return { items, visible: null };
		}
		if (recent.length < 2) return { items, visible: null };
		if (scrubPool && lastScrubItems === items && lastScrubResult) {
			return lastScrubResult;
		}
		// Keep all cards seen during an active scrub session mounted in stable DOM slots.
		// An item present in the active week always uses the active week's badge, corners and geometry.
		if (!scrubPool) {
			scrubPool = new Map<string, PlacedItem>();
			// Seed in prior-week order first so already-mounted DOM order stays stable.
			for (const item of recent[1].items) scrubPool.set(item.key, item);
		}
		for (const item of items) scrubPool.set(item.key, item);
		const result = {
			items: [...scrubPool.values()],
			visible: new Set(items)
		};
		lastScrubItems = items;
		lastScrubResult = result;
		return result;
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
