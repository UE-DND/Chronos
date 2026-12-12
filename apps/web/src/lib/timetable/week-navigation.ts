import type { ReadonlyTimetable } from '@chronos/core';

/** Neighboring weeks to keep laid out and mounted around the live pager week. */
export const WEEK_PAGER_NEIGHBOR_RADIUS = 3;
export const TIMETABLE_CLICK_GUARD_MS = 120;

export function buildWeekList(startWeek: number, endWeek: number): number[] {
	const start = Math.min(startWeek, endWeek);
	const length = Math.max(startWeek, endWeek) - start + 1;
	return Array.from({ length }, (_, i) => start + i);
}

export function clampDisplayedWeek(week: number, startWeek: number, endWeek: number): number {
	return Math.min(Math.max(week, startWeek), endWeek);
}

export function resolveDisplayedWeek(
	timetable: ReadonlyTimetable | null,
	displayedWeek: number,
	displayedWeekTimetableId: string | null | undefined,
	academicWeek: number
): number {
	if (!timetable) return 1;
	const target = displayedWeekTimetableId !== timetable.id ? academicWeek : displayedWeek;
	return clampDisplayedWeek(
		target,
		timetable.academicConfig.startWeek,
		timetable.academicConfig.endWeek
	);
}

export function slideIndexFromWeek(startWeek: number, week: number, weekCount: number): number {
	return weekCount <= 0 ? 0 : Math.max(0, Math.min(week - startWeek, weekCount - 1));
}

export function weekFromSlideIndex(startWeek: number, slideIndex: number): number {
	return startWeek + slideIndex;
}

export function scrollOffsetFromWeek(week: number, pageWidth: number, startWeek: number): number {
	return pageWidth <= 0 ? 0 : (week - startWeek) * pageWidth;
}

export function pagerPreviewWeekFromScroll(
	scrollLeft: number,
	pageWidth: number,
	startWeek: number,
	endWeek: number
): number | null {
	if (pageWidth <= 0) return null;
	const start = Math.min(startWeek, endWeek);
	const end = Math.max(startWeek, endWeek);
	const raw = start + scrollLeft / pageWidth;
	return Number.isFinite(raw) ? Math.min(end, Math.max(start, raw)) : null;
}

export function committedWeekFromScroll(
	scrollLeft: number,
	pageWidth: number,
	startWeek: number,
	endWeek: number
): number | null {
	const preview = pagerPreviewWeekFromScroll(scrollLeft, pageWidth, startWeek, endWeek);
	return preview == null ? null : Math.round(preview);
}

export function shouldPaintPagerWeek(
	week: number,
	displayedWeek: number,
	paintAdjacent: boolean,
	radius = 1
): boolean {
	return week === displayedWeek || (paintAdjacent && Math.abs(week - displayedWeek) <= radius);
}

export function academicBounds(timetable: ReadonlyTimetable | null): {
	startWeek: number;
	endWeek: number;
} {
	return {
		startWeek: timetable?.academicConfig.startWeek ?? 1,
		endWeek: timetable?.academicConfig.endWeek ?? 1
	};
}

/** The borderless pager's CSS width preserves subpixels and excludes ancestor transforms. */
export function weekPagerPageWidth(node: HTMLElement): number {
	return Number.parseFloat(getComputedStyle(node).width) || 0;
}
