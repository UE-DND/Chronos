<script lang="ts">
	import { fromStore } from 'svelte/store';
	import type { ChronosUiView } from '../reactivity/chronos-ui-controller';
	import {
		AcademicCalendarService,
		computeTimetableWeekLayout,
		COURSE_PALETTE_ENTRIES,
		type CoursePaletteEntry
	} from '@chronos/core';
	import TimetablePreviewGrid from './TimetablePreviewGrid.svelte';
	import TimetableWallpaperLayer from './TimetableWallpaperLayer.svelte';
	import type { TimetableWallpaperFit } from './timetable-wallpaper-layer';

	interface Props {
		controller: ChronosUiView;
		displayedWeek?: number;
		coursePalette?: readonly CoursePaletteEntry[];
		hasDynamicBackground?: boolean;
		wallpaperUri?: string | null;
		renderWallpaper?: boolean;
		interactive?: boolean;
		fit?: TimetableWallpaperFit;
	}

	let {
		controller,
		displayedWeek: propDisplayedWeek,
		coursePalette: propCoursePalette,
		hasDynamicBackground = false,
		wallpaperUri = null,
		renderWallpaper = true,
		interactive = false,
		fit = 'cover'
	}: Props = $props();

	const calendarService = new AcademicCalendarService();
	const ui = $derived(fromStore(controller.snapshot));
	const hostTranslate = (key: string, params?: Record<string, unknown>) =>
		controller.translatePlugin('host-ui', key, params);

	const timetable = $derived(ui.current.currentTimetable);
	const today = $derived(ui.current.todayIso);
	const displayedWeek = $derived(propDisplayedWeek ?? ui.current.activeWeek);
	const isCurrentWeek = $derived(
		displayedWeek ===
			(timetable
				? calendarService.calculateAcademicWeek(today, timetable.academicConfig)
				: ui.current.activeWeek)
	);
	const prefs = $derived(ui.current.userPreferences);
	const resolvedPalette = $derived(
		propCoursePalette?.length ? propCoursePalette : COURSE_PALETTE_ENTRIES
	);
	const preview = $derived.by(() => {
		void ui.current.calendarRevision;
		if (!timetable) return null;
		return computeTimetableWeekLayout({
			timetable,
			holidays: controller.resolveHolidays(timetable),
			displayedWeek,
			todayIso: today,
			academicCalendarService: calendarService,
			coursePalette: resolvedPalette,
			paletteCourses: timetable.courses,
			layoutMode: prefs.timetableLayoutMode,
			capsuleCornerStyle: prefs.capsuleCornerStyle
		});
	});
</script>

{#snippet previewGrid()}
	{#if timetable && preview}
		<TimetablePreviewGrid
			{displayedWeek}
			gridModel={preview.gridModel}
			courseDisplayModels={preview.courseDisplayModels}
			coursePalette={resolvedPalette}
			paletteCourses={timetable.courses}
			hasDynamicBackground={
				renderWallpaper ? hasDynamicBackground && Boolean(wallpaperUri) : hasDynamicBackground
			}
			layoutMode={prefs.timetableLayoutMode}
			capsuleCornerStyle={prefs.capsuleCornerStyle}
			{interactive}
			{isCurrentWeek}
			currentPeriodIndex={ui.current.currentPeriodIndex}
			periodHighlightEnabled={prefs.currentPeriodHighlightEnabled}
			courseBadges={ui.current.courseBadges}
			{hostTranslate}
		/>
	{/if}
{/snippet}

{#if timetable && preview}
	{#if renderWallpaper}
		<TimetableWallpaperLayer
			wallpaperUri={hasDynamicBackground && wallpaperUri ? wallpaperUri : null}
			{fit}
		>
			{@render previewGrid()}
		</TimetableWallpaperLayer>
	{:else}
		{@render previewGrid()}
	{/if}
{:else}
	<div class="flex min-h-[12rem] items-center justify-center p-8">
		<p class="text-body-medium text-center text-on-surface-variant">
			{hostTranslate('timetable.preview.empty')}
		</p>
	</div>
{/if}
