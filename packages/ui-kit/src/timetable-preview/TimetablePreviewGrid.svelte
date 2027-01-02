<script lang="ts">
	import { rootFontMetrics } from '../theme/font-size.svelte';
	import './timetable-dynamic-tint.css';
	import type { Attachment } from 'svelte/attachments';
	import {
		placeCapsules,
		type CapsuleCornerStyle,
		type Course,
		type CoursePaletteEntry,
		type ReadonlyCourseBadges,
		type TimetableCourseDisplayModel,
		type TimetableGridModel,
		type TimetableLayoutMode
	} from '@chronos/core';
	import { capsuleCornerAttrs } from '../timetable/capsule-corners';
	import { timetableDayColumnHeaderLabel, timetableMonthLabel } from './day-labels';
	import CourseCapsuleContent from './CourseCapsuleContent.svelte';
	import {
		timetableBodyTintClass,
		timetableDayColumnDateClass,
		timetableDayColumnDateShellClass,
		timetableHolidayColumnOverlayClass,
		isCurrentCourseCapsule,
		timetablePeriodIndexClass,
		timetableSideTimeClass,
		timetableSidebarTintClass,
		timetableSolidBgClass,
		timetableTopTextClass
	} from './timetable-grid-chrome';
	import { getContext } from 'svelte';
	import { fromStore } from 'svelte/store';
	import { PREVIEW_PAINT_READY_CONTEXT, type PreviewPaintReadySource } from './preview-paint-ready';

	const ROW_HEIGHT = '5.5rem';
	const SIDEBAR_WIDTH = '3.25rem';

	const setPressed = (el: HTMLElement, pressed: boolean) =>
		el.toggleAttribute('data-pressed', pressed);
	const clearPressed = (event: PointerEvent) =>
		setPressed(event.currentTarget as HTMLElement, false);

	const paintReadySource = getContext<PreviewPaintReadySource | undefined>(
		PREVIEW_PAINT_READY_CONTEXT
	);
	const paintReadyView = $derived(
		paintReadySource ? fromStore(paintReadySource) : { current: true }
	);
	const paintReady = $derived(paintReadyView.current);

	interface Props {
		displayedWeek: number;
		gridModel: TimetableGridModel;
		courseDisplayModels: TimetableCourseDisplayModel[];
		coursePalette: readonly CoursePaletteEntry[];
		paletteCourses?: readonly { name: string; color?: string }[];
		hasDynamicBackground?: boolean;
		layoutMode?: TimetableLayoutMode;
		capsuleCornerStyle?: CapsuleCornerStyle;
		interactive?: boolean;
		isCurrentWeek?: boolean;
		currentPeriodIndex?: number | null;
		periodHighlightEnabled?: boolean;
		courseBadges?: ReadonlyCourseBadges;
		expandedSlots?: ReadonlySet<string>;
		onExpandSlot?: (slotKey: string) => void;
		onCourseClick?: (course: Course) => void;
		hostTranslate?: (key: string, params?: Record<string, unknown>) => string;
	}

	let {
		gridModel,
		courseDisplayModels,
		coursePalette,
		paletteCourses,
		hasDynamicBackground = false,
		layoutMode = 'fixed',
		capsuleCornerStyle = 'sharp',
		interactive = false,
		isCurrentWeek = false,
		currentPeriodIndex: propCurrentPeriodIndex,
		periodHighlightEnabled = false,
		courseBadges = {},
		expandedSlots: propExpandedSlots,
		onExpandSlot,
		onCourseClick,
		hostTranslate = (key: string) => key
	}: Props = $props();

	let gridBodyWidth = $state(0);
	let bodyViewportHeight = $state(0);
	let internalExpandedSlots = $state(new Set<string>());

	const effectiveExpandedSlots = $derived(propExpandedSlots ?? internalExpandedSlots);
	const visibleDayCount = $derived(gridModel.visibleDays.length);
	const columnWidthPx = $derived(visibleDayCount > 0 ? gridBodyWidth / visibleDayCount : 0);

	const placements = $derived(
		paintReady
			? placeCapsules({
					fontScale: rootFontMetrics.scale,
					courseDisplayModels,
					visibleDays: gridModel.visibleDays,
					displayedPeriodCount: gridModel.displayedPeriodCount,
					columnWidthPx,
					expandedSlotKeys: effectiveExpandedSlots,
					coursePalette,
					paletteCourses,
					layoutMode,
					capsuleCornerStyle
				})
			: []
	);

	const todayDayOfWeek = $derived(
		gridModel.visibleDays.find((day) => day.isToday)?.dayOfWeek ?? null
	);
	const isFitLayout = $derived(layoutMode === 'compact');
	const effectivePeriodIndex = $derived(
		periodHighlightEnabled ? (propCurrentPeriodIndex ?? null) : null
	);
	const rowHeightCss = $derived(
		!isFitLayout || bodyViewportHeight <= 0 || gridModel.displayedPeriodCount <= 0
			? ROW_HEIGHT
			: `${bodyViewportHeight / gridModel.displayedPeriodCount}px`
	);

	function expandSlot(key: string) {
		if (onExpandSlot) onExpandSlot(key);
		else internalExpandedSlots = new Set([...internalExpandedSlots, key]);
	}

	const observeSize =
		(onResize: (node: HTMLElement) => void): Attachment<HTMLElement> =>
		(node) => {
			onResize(node);
			const observer = new ResizeObserver(() => onResize(node));
			observer.observe(node);
			return () => observer.disconnect();
		};
	const gridBodyWidthAttach = observeSize((node) => (gridBodyWidth = node.clientWidth));
	const bodyViewportAttach = observeSize((node) => (bodyViewportHeight = node.clientHeight));
</script>

{#if paintReady}
	<div
		class="relative flex h-full min-h-0 w-full flex-1 flex-col {timetableSolidBgClass(
			hasDynamicBackground
		)}"
		style="--row-height: {rowHeightCss}; --sidebar-width: {SIDEBAR_WIDTH}"
	>
		<div class="flex shrink-0 items-center py-2 {timetableSidebarTintClass(hasDynamicBackground)}">
			<div
				class="text-body-small flex w-[var(--sidebar-width)] translate-x-[2px] items-center justify-center whitespace-nowrap {timetableTopTextClass()}"
			>
				<span data-adaptive-text="">
					{timetableMonthLabel(gridModel.monthLabel, hostTranslate)}
				</span>
			</div>
			<div class="flex min-w-0 flex-1">
				{#each gridModel.visibleDays as day (day.dayOfWeek)}
					<div class="flex min-w-0 flex-1 flex-col items-center">
						<span
							data-adaptive-text=""
							class="text-body-small max-w-full truncate {timetableTopTextClass()}"
						>
							{day.date.slice(8, 10)}
						</span>
						<div
							data-adaptive-text={!day.holiday && !day.isToday ? '' : undefined}
							class="{timetableDayColumnDateShellClass()} {timetableDayColumnDateClass(day)}"
						>
							{timetableDayColumnHeaderLabel(day, hostTranslate)}
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div
			{@attach bodyViewportAttach}
			class="min-h-0 flex-1 {isFitLayout
				? 'overflow-hidden'
				: 'overflow-y-auto'} {timetableBodyTintClass(hasDynamicBackground)}"
			role="region"
			aria-label={hostTranslate('timetable.grid.aria')}
		>
			<div class="flex" style:height="calc(var(--row-height) * {gridModel.displayedPeriodCount})">
				<aside
					aria-label={hostTranslate('timetable.grid.periodsAria')}
					class="shrink-0"
					style:width="var(--sidebar-width)"
					style:height="calc(var(--row-height) * {gridModel.displayedPeriodCount})"
				>
					{#each gridModel.periods as period (period.index)}
						<div
							class="flex h-[var(--row-height)] flex-col items-center justify-center px-1 text-center"
						>
							<span data-adaptive-text="" class={timetablePeriodIndexClass()}>{period.index}</span>
							<span
								data-adaptive-text=""
								class="text-caption mt-1 font-mono leading-tight {timetableSideTimeClass()}"
							>
								{period.startTime}<br />{period.endTime}
							</span>
						</div>
					{/each}
				</aside>

				<div
					{@attach gridBodyWidthAttach}
					class="relative min-w-0 flex-1"
					style:height="calc(var(--row-height) * {gridModel.displayedPeriodCount})"
				>
					{#each gridModel.visibleDays as day, columnIndex (day.dayOfWeek)}
						{#if day.holiday}
							<div
								class="pointer-events-none absolute top-0 {timetableHolidayColumnOverlayClass(
									hasDynamicBackground
								)}"
								style:left="{(columnIndex / visibleDayCount) * 100}%"
								style:width="{100 / visibleDayCount}%"
								style:height="100%"
							></div>
						{/if}
					{/each}
					{#each placements as item (item.key)}
						{const span = $derived(item.geometry.endPeriod - item.geometry.startPeriod + 1)}
						<div
							class="absolute box-border overflow-hidden"
							style:top="calc((var(--row-height) * {item.geometry.startPeriod - 1}))"
							style:left="{item.geometry.leftPercent}%"
							style:width="{item.geometry.widthPercent}%"
							style:height="calc(var(--row-height) * {span})"
						>
							{#if item.kind === 'overlap-placeholder'}
								{const overlapClass = $derived(
									'flex h-full w-full items-center justify-center border border-outline-variant/50 bg-surface-variant p-2 text-center'
								)}
								{const overlapStyle = $derived(capsuleCornerAttrs(item.corners).style)}
								{#snippet overlapLabel()}
									<span class="text-on-surface-variant" style:font-size="{item.placeholderPx}px">
										{hostTranslate('timetable.grid.overlap', { count: item.count })}
									</span>
								{/snippet}
								{#if interactive}
									<button
										type="button"
										class={overlapClass}
										style={overlapStyle}
										onclick={() => expandSlot(item.key)}
									>
										{@render overlapLabel()}
									</button>
								{:else}
									<div class={overlapClass} style={overlapStyle}>{@render overlapLabel()}</div>
								{/if}
							{:else}
								{const badgeText = $derived(
									item.badgeLabel || courseBadges[item.course.id]?.[0]?.text
								)}
								{const isCurrent = $derived(
									isCurrentCourseCapsule({
										displayModel: item.displayModel,
										isCurrentWeek,
										todayDayOfWeek,
										currentPeriodIndex: effectivePeriodIndex
									})
								)}
								{const capsuleClass = $derived(
									`course-capsule ${interactive ? 'course-capsule--pressable ' : ''}flex h-full min-h-0 w-full flex-col overflow-hidden border p-2 text-left ${item.displayModel.isHolidayMuted ? 'opacity-40' : item.displayModel.isInDisplayedWeek ? '' : 'opacity-45'}`
								)}
								{const capsuleStyle = $derived(
									`${capsuleCornerAttrs(item.corners).style}; --capsule: ${item.colors.background}; --capsule-fg: ${item.colors.text}`
								)}
								{#if interactive}
									<button
										type="button"
										data-current-course={isCurrent ? '' : undefined}
										aria-current={isCurrent ? 'true' : undefined}
										class={capsuleClass}
										style={capsuleStyle}
										onpointerdown={(e) => setPressed(e.currentTarget, true)}
										onpointerup={clearPressed}
										onpointerleave={clearPressed}
										onpointercancel={clearPressed}
										onclick={() => onCourseClick?.(item.course)}
									>
										<CourseCapsuleContent {item} {badgeText} />
									</button>
								{:else}
									<div
										data-current-course={isCurrent ? '' : undefined}
										class={capsuleClass}
										style={capsuleStyle}
									>
										<CourseCapsuleContent {item} {badgeText} />
									</div>
								{/if}
							{/if}
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
{:else}
	<div class="h-full min-h-0 w-full flex-1 bg-canvas"></div>
{/if}
