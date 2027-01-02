<script lang="ts">
	import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import type { TimetableScreenController } from '#lib/timetable/timetable-screen.svelte.ts';
	import { timetableDayLabel } from '#lib/timetable/day-labels.ts';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import { dayOfWeekFromIso } from '@chronos/core';
	import { getContext } from 'svelte';

	import TopAppBar from '#lib/components/TopAppBar.svelte';
	import { createCapsulePagerPreview } from '#lib/timetable/capsule-pager-preview.ts';
	import TimetableWeekSwiper from './TimetableWeekSwiper.svelte';
	import TimetableCapsuleIndicator from './TimetableCapsuleIndicator.svelte';

	let {
		screen,
		active = true,
		onCourseClick
	}: {
		screen: TimetableScreenController;
		active?: boolean;
		onCourseClick: (courseId: string) => void;
	} = $props();

	const screenState = $derived(screen.state);
	const shell = getContext<AppShellController>('appShell');

	const coursePalette = $derived(shell.appearance.coursePalette);
	const hasWallpaper = $derived(shell.state.hasWallpaper);
	const wallpaperUri = $derived(shell.state.wallpaperUri);
	const isDark = $derived(shell.state.isDark);
	const wallpaperMaskEnabled = $derived(shell.controller.userPreferences.wallpaperMaskEnabled);
	const layoutMode = $derived(shell.state.effectiveTimetableLayoutMode);
	const capsuleCornerStyle = $derived(shell.controller.userPreferences.capsuleCornerStyle);

	let containerEl = $state<HTMLDivElement | undefined>();

	$effect(() => {
		if (!hasWallpaper || wallpaperMaskEnabled || !wallpaperUri || !containerEl) return;
		const target = containerEl;
		const uri = wallpaperUri;
		const dark = isDark;
		let activeEffect = true;
		let stop: (() => void) | undefined;
		void import('#lib/wallpaper/adaptive-text.ts').then(({ attachAdaptiveWallpaperText }) => {
			if (!activeEffect) return;
			stop = attachAdaptiveWallpaperText(target, uri, dark, undefined, { defer: true });
		});
		return () => {
			activeEffect = false;
			stop?.();
		};
	});

	const pendingWeekDelete = $derived(screen.pendingWeekDelete);
	let weekDeleteSheetOpen = $state(false);
	let WeekDeleteConfirmation = $state<typeof import('./WeekDeleteConfirmation.svelte').default>();
	let BottomSheet = $state<typeof import('#lib/components/ui/BottomSheet.svelte').default>();
	const pagerPreview = createCapsulePagerPreview();

	const displayedWeekNumber = $derived(screenState.displayedWeek);
	const headerTodayLabel = $derived(
		displayedWeekNumber === screenState.academicWeek
			? timetableDayLabel(dayOfWeekFromIso(screenState.today))
			: ''
	);
	const weekLabel = $derived(
		hostT('timetable.week.label', {
			week: displayedWeekNumber,
			today: headerTodayLabel ? ` ${headerTodayLabel}` : ''
		})
	);

	$effect(() => {
		const request = pendingWeekDelete;
		if (!request) return;
		weekDeleteSheetOpen = true;
		if (!WeekDeleteConfirmation || !BottomSheet) {
			void Promise.all([
				import('./WeekDeleteConfirmation.svelte'),
				import('#lib/components/ui/BottomSheet.svelte')
			]).then(
				([confirmModule, sheetModule]) => {
					WeekDeleteConfirmation = confirmModule.default;
					BottomSheet = sheetModule.default;
				},
				() => {
					if (screen.pendingWeekDelete === request) {
						screen.cancelWeekDelete();
						snackbarKey('common.loadFailed');
					}
				}
			);
		}
	});

	function onWindowKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !screenState.isEditing) return;
		if (event.defaultPrevented) return;
		const target = event.target;
		if (
			target instanceof Element &&
			target.closest('[data-dialog-content], [data-dialog-overlay]')
		) {
			return;
		}
		screen.interaction.exitEdit();
	}

	$effect(() => {
		if (!active && screenState.isEditing) {
			screen.interaction.exitEdit();
		}
	});
</script>

<svelte:window onkeydown={active ? onWindowKeydown : undefined} />

<div class="relative flex h-full min-h-0 flex-col">
	<TopAppBar class="timetable-week-top-bar shrink-0">
		{#snippet titleSnippet()}
			<div class="flex min-h-0 flex-1 items-center py-0.5 text-left sm:py-1" aria-label={weekLabel}>
				<p class="text-title-large truncate leading-tight">
					{weekLabel}
				</p>
			</div>
		{/snippet}
	</TopAppBar>

	<div
		bind:this={containerEl}
		class="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden"
		data-wallpaper-mask={wallpaperMaskEnabled ? 'true' : 'false'}
		data-has-wallpaper={hasWallpaper ? 'true' : 'false'}
	>
		{#key screenState.currentTimetable?.id}
			<TimetableWeekSwiper
				{screen}
				{active}
				hasDynamicBackground={hasWallpaper}
				{coursePalette}
				{layoutMode}
				{capsuleCornerStyle}
				{onCourseClick}
				{pagerPreview}
			/>
		{/key}
	</div>

	{#if !screenState.isEditing && screenState.currentTimetable}
		<TimetableCapsuleIndicator {screen} {pagerPreview} />
	{/if}
</div>

{#if pendingWeekDelete && WeekDeleteConfirmation && BottomSheet}
	{const DeleteConfirm = $derived(WeekDeleteConfirmation)}
	{const Sheet = $derived(BottomSheet)}
	<DeleteConfirm
		courseName={pendingWeekDelete.course.name}
		week={pendingWeekDelete.week}
		onCancel={() => (weekDeleteSheetOpen = false)}
		onConfirm={() => void screen.confirmWeekDelete()}
	>
		{#snippet children({ title, description, footer })}
			<Sheet
				bind:open={weekDeleteSheetOpen}
				showHandle={false}
				onOpenChangeComplete={(isOpen) => {
					if (!isOpen) screen.cancelWeekDelete();
				}}
				{title}
				{description}
				{footer}
			/>
		{/snippet}
	</DeleteConfirm>
{/if}
