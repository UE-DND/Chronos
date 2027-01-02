<script lang="ts">
	import { getContext, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import { trackEvent } from '#lib/client/analytics.ts';
	import {
		assignCourseDisplayColors,
		type CapsuleCornerStyle,
		type TimetableLayoutMode
	} from '@chronos/core';
	import type { CoursePaletteEntry } from '@chronos/core';
	import type { TimetableScreenController } from '#lib/timetable/timetable-screen.svelte.ts';
	import { createWeekPagerController } from '#lib/timetable/week-pager-controller.svelte.ts';
	import type { CapsulePagerPreview } from '#lib/timetable/capsule-pager-preview.ts';
	import TimetableGrid from './TimetableGrid.svelte';

	let {
		screen,
		hasDynamicBackground,
		coursePalette,
		layoutMode,
		capsuleCornerStyle = 'sharp',
		active = true,
		onCourseClick,
		pagerPreview
	}: {
		screen: TimetableScreenController;
		hasDynamicBackground: boolean;
		coursePalette: readonly CoursePaletteEntry[];
		layoutMode: TimetableLayoutMode;
		capsuleCornerStyle?: CapsuleCornerStyle;
		active?: boolean;
		onCourseClick: (courseId: string) => void;
		pagerPreview?: CapsulePagerPreview;
	} = $props();

	const shell = getContext<AppShellController>('appShell');
	const screenState = $derived(screen.state);
	const weeks = $derived(screenState.weeks);
	const periodHighlightEnabled = $derived(
		shell.controller.userPreferences.currentPeriodHighlightEnabled
	);
	const scrubbing = $derived(screenState.isScrubbing);
	const allowPagerTouch = $derived(!screenState.isEditing && !scrubbing);
	const scrollPositions = new Map<number, number>();

	let viewport = $state({ width: 0, height: 0 });
	function updateViewport(width: number, height: number) {
		if (width !== viewport.width || height !== viewport.height) viewport = { width, height };
	}
	const paletteCourses = $derived(screenState.currentTimetable?.courses ?? []);
	const paletteByName = $derived(assignCourseDisplayColors(paletteCourses, coursePalette));

	const pager = createWeekPagerController({
		setPreview: (week) => pagerPreview?.setPreview(week),
		clearPreview: () => pagerPreview?.clearPreview(),
		setDisplayedWeek: (week) => screen.setDisplayedWeek(week),
		onFirstMove: () => screen.interaction.notePagerFirstMove(),
		onCompleted: () => trackEvent('timetable_week_swipe')
	});
	const paintWeek = $derived(pager.state.paintWeek || screenState.pagerWeek);
	const pages = $derived(
		weeks.map((week) => ({
			week,
			key: pager.state.pageKey(week, paintWeek)
		}))
	);
	const pagerContext = $derived({
		timetableId: screenState.currentTimetable?.id ?? null,
		startWeek: screenState.startWeek,
		endWeek: screenState.endWeek,
		displayedWeek: screenState.pagerWeek,
		scrubbing,
		navigationRevision: screenState.navigationRevision,
		active,
		allowTouch: allowPagerTouch
	});

	$effect.pre(() => {
		const context = pagerContext;
		untrack(() => {
			pager.sync(context);
			screen.drop.sync({
				timetableId: context.timetableId,
				week: context.displayedWeek,
				active: context.active
			});
		});
	});
	const pagerAttach: Attachment<HTMLDivElement> = (node) =>
		untrack(() => {
			pager.sync(pagerContext);
			return pager.attach(node);
		});
</script>

<div
	class={[
		'timetable-week-pager',
		{
			'timetable-week-pager-locked': screenState.isEditing,
			'timetable-week-pager-pending': !pager.state.ready
		}
	]}
	{@attach pagerAttach}
>
	{#each pages as { week, key } (key)}
		{const displayedWeek = $derived(
			week === paintWeek && scrubbing
				? screenState.displayedWeek
				: pager.state.modelWeek(week, paintWeek)
		)}
		<div class="timetable-week-page">
			{#if displayedWeek !== null}
				{const models = $derived(screenState.weekViewport?.(displayedWeek))}
				{#if models}
					<TimetableGrid
						{displayedWeek}
						isCurrentWeek={displayedWeek === screenState.academicWeek}
						currentPeriodIndex={screenState.currentPeriodIndex}
						scrollPeriodIndex={screenState.scrollPeriodIndex}
						{periodHighlightEnabled}
						expandedSlots={screenState.expandedSlots}
						onExpandSlot={(slotKey) => screen.expandSlot(slotKey)}
						interaction={screen.interaction}
						drop={screen.drop}
						{active}
						gridModel={models.gridModel}
						{scrollPositions}
						scrubbing={scrubbing && week === paintWeek}
						courseDisplayModels={models.courseDisplayModels}
						courseBadges={shell.controller.courseBadges}
						{hasDynamicBackground}
						{coursePalette}
						{paletteByName}
						{viewport}
						onViewportResize={week === paintWeek ? updateViewport : undefined}
						{paletteCourses}
						{layoutMode}
						{capsuleCornerStyle}
						onCourseClick={(course) => onCourseClick(course.id)}
						onRequestWeekDelete={(course, week) => screen.requestWeekDelete(course, week)}
					/>
				{/if}
			{/if}
		</div>
	{/each}
</div>

<style>
	.timetable-week-pager {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 100%;
		flex: 1;
		min-height: 0;
		height: 100%;
		width: 100%;
		overflow-x: auto;
		overflow-y: hidden;
		scroll-snap-type: x mandatory;
		overscroll-behavior: contain;
		-webkit-overflow-scrolling: touch;
		touch-action: pan-y;
	}

	.timetable-week-pager-locked {
		overflow-x: hidden;
		touch-action: pan-y;
	}

	.timetable-week-pager-pending {
		visibility: hidden;
	}

	.timetable-week-page {
		height: 100%;
		overflow: hidden;
		contain: style;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
</style>
