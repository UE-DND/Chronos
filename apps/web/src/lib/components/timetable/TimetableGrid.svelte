<script lang="ts">
	import { rootFontMetrics } from '@chronos/ui-kit/theme/font-size.svelte.ts';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import type { Attachment } from 'svelte/attachments';
	import {
		ALL_CORNERS_ROUNDED,
		type Course,
		type ReadonlyCourseBadges,
		type CoursePaletteEntry,
		type PlacedCourseCapsule,
		type TimetableCourseDisplayModel,
		type TimetableGridModel
	} from '@chronos/core';
	import type { CapsuleCornerStyle, CapsuleCorners, TimetableLayoutMode } from '@chronos/core';
	import CourseCapsuleContent from '@chronos/ui-kit/timetable-preview/CourseCapsuleContent.svelte';
	import { capsuleCornerAttrs } from '@chronos/ui-kit/timetable/capsule-corners';
	import {
		observeResize,
		readResizeEntryBox
	} from '@chronos/ui-kit/utils/shared-resize-observer.ts';
	import { timetableDayColumnHeaderLabel, timetableMonthLabel } from '#lib/timetable/day-labels.ts';
	import { createWeekPlacements } from '#lib/timetable/week-viewport.ts';
	import {
		buildCourseCapsuleAriaLabel,
		buildOverlapPlaceholderAriaLabel
	} from '#lib/timetable/course-a11y.ts';
	import {
		calculatePeriodCenterScrollOffset,
		calculatePeriodOffsetByIndex
	} from '#lib/timetable/period-scroll.ts';
	import { trackEvent } from '#lib/client/analytics.ts';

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
	} from '@chronos/ui-kit/timetable-preview/timetable-grid-chrome.ts';
	import type { TimetableDropController } from '#lib/timetable/timetable-drop.svelte.ts';
	import { type TimetableInteraction } from '#lib/timetable/timetable-interaction.svelte.ts';
	import { haptic } from '#lib/haptic/haptic.ts';
	import { getHostPlatform } from '#lib/platform/host-platform.ts';

	const SCROLL_ROW_HEIGHT = '5.5rem';
	const SIDEBAR_WIDTH_REM = 3.25;

	function setCapsulePressed(el: HTMLButtonElement, pressed: boolean) {
		if (pressed) {
			el.setAttribute('data-pressed', '');
		} else {
			el.removeAttribute('data-pressed');
		}
	}

	function estimateGridBodyWidth(): number {
		if (typeof window === 'undefined') return 0;
		const rem = rootFontMetrics.pixels;
		return Math.max(0, window.innerWidth - SIDEBAR_WIDTH_REM * rem);
	}

	interface Props {
		displayedWeek: number;
		isCurrentWeek: boolean;
		currentPeriodIndex: number | null;
		scrollPeriodIndex?: number | null;
		periodHighlightEnabled?: boolean;
		expandedSlots?: ReadonlySet<string>;
		onExpandSlot?: (slotKey: string) => void;
		gridModel: TimetableGridModel;
		scrollPositions?: Map<number, number>;
		scrubbing?: boolean;
		courseDisplayModels: TimetableCourseDisplayModel[];
		hasDynamicBackground: boolean;
		coursePalette: readonly CoursePaletteEntry[];
		paletteCourses: readonly { name: string }[];
		paletteByName?: ReadonlyMap<string, CoursePaletteEntry>;
		viewport?: { width: number; height: number };
		onViewportResize?: (width: number, height: number) => void;
		layoutMode?: TimetableLayoutMode;
		capsuleCornerStyle?: CapsuleCornerStyle;
		onCourseClick?: (course: Course) => void;
		onRequestWeekDelete?: (course: Course, week: number) => void;
		interaction: TimetableInteraction;
		drop: TimetableDropController;
		active?: boolean;
		interactive?: boolean;
		courseBadges?: ReadonlyCourseBadges;
	}

	let {
		displayedWeek,
		isCurrentWeek,
		currentPeriodIndex,
		scrollPeriodIndex = currentPeriodIndex,
		periodHighlightEnabled = false,
		expandedSlots: propExpandedSlots,
		onExpandSlot,
		gridModel,
		scrollPositions,
		scrubbing = false,
		courseDisplayModels,
		hasDynamicBackground,
		coursePalette,
		paletteCourses,
		paletteByName,
		viewport,
		onViewportResize,
		layoutMode = 'fixed',
		capsuleCornerStyle = 'sharp',
		onCourseClick,
		onRequestWeekDelete,
		interaction,
		drop,
		active = true,
		interactive = true,
		courseBadges = {}
	}: Props = $props();

	const effectivePeriodIndex = $derived(periodHighlightEnabled ? currentPeriodIndex : null);
	const isEditing = $derived(interaction.isEditing);
	const dragState = $derived(interaction.drag?.week === displayedWeek ? interaction.drag : null);

	let scrollContainer = $state<HTMLDivElement | undefined>();
	let gridBodyEl = $state<HTMLDivElement | undefined>();
	let localViewport = $state({ width: 0, height: 0 });
	// Preserve clientHeight/clientWidth rounding for period centering and capsule breakpoints.
	const bodyViewportHeight = $derived(Math.round((viewport ?? localViewport).height));
	let centeredFor = $state<number | null>(null);
	let internalExpandedSlots = $state(new Set<string>());

	const effectiveGridBodyWidth = $derived(
		(viewport ?? localViewport).width
			? Math.max(
					0,
					Math.round((viewport ?? localViewport).width - SIDEBAR_WIDTH_REM * rootFontMetrics.pixels)
				)
			: estimateGridBodyWidth()
	);

	const settling = $derived(drop.state.preview?.week === displayedWeek ? drop.state.preview : null);

	function isCourseConcealed(courseId: string): boolean {
		if (dragState?.course.id === courseId) return true;
		if (!settling) return false;
		if (settling.concealedCourseId === courseId) return true;
		return settling.course.id === courseId;
	}

	const dropPreview = $derived(
		dragState && !dragState.overDeleteZone
			? {
					targetColIndex: dragState.targetColIndex,
					targetStartPeriod: dragState.targetStartPeriod,
					course: dragState.course,
					placed: dragState.placed
				}
			: settling
				? {
						targetColIndex: settling.targetColIndex,
						targetStartPeriod: settling.targetStartPeriod,
						course: settling.course,
						placed: settling.placed
					}
				: null
	);

	const effectiveExpandedSlots = $derived(propExpandedSlots ?? internalExpandedSlots);
	const visibleDayCount = $derived(gridModel.visibleDays.length);
	const columnWidthPx = $derived(
		visibleDayCount > 0 ? effectiveGridBodyWidth / visibleDayCount : 0
	);

	const displayedPeriodCount = $derived(gridModel.displayedPeriodCount);
	const placeWeek = $derived(
		createWeekPlacements({
			fontScale: rootFontMetrics.scale,
			displayedPeriodCount,
			columnWidthPx,
			expandedSlotKeys: new Set(effectiveExpandedSlots),
			coursePalette,
			paletteCourses,
			paletteByName,
			layoutMode,
			capsuleCornerStyle
		})
	);
	const placements = $derived(placeWeek(courseDisplayModels, gridModel.visibleDays, scrubbing));

	const placedCourseByKey = $derived.by(() => {
		const map = new Map<string, PlacedCourseCapsule>();
		for (const item of placements.items) {
			if (placements.visible && !placements.visible.has(item)) continue;
			if (item.kind === 'course') map.set(item.key, item);
		}
		return map;
	});

	const todayDayOfWeek = $derived(
		gridModel.visibleDays.find((day) => day.isToday)?.dayOfWeek ?? null
	);
	const solidBgClass = $derived(timetableSolidBgClass(hasDynamicBackground));
	const isFitLayout = $derived(layoutMode === 'compact');
	const capsuleLayoutReady = $derived(!isFitLayout || bodyViewportHeight > 0);
	const rowHeightCss = $derived(
		!isFitLayout || bodyViewportHeight <= 0 || gridModel.displayedPeriodCount <= 0
			? SCROLL_ROW_HEIGHT
			: `${bodyViewportHeight / gridModel.displayedPeriodCount}px`
	);

	function scrollToCurrentPeriod(smooth = false): boolean {
		if (isFitLayout || !isCurrentWeek || !scrollContainer || bodyViewportHeight <= 0) {
			return false;
		}
		const target = periodHighlightEnabled ? scrollPeriodIndex : null;
		if (target == null) return false;

		const periodElements = scrollContainer.querySelectorAll<HTMLElement>('aside > div');
		const targetEl =
			target >= 1 && target <= periodElements.length ? periodElements[target - 1] : null;

		const targetOffset = targetEl
			? calculatePeriodCenterScrollOffset({
					periodTop: targetEl.offsetTop,
					periodHeight: targetEl.offsetHeight,
					viewportHeight: bodyViewportHeight,
					scrollHeight: scrollContainer.scrollHeight
				})
			: calculatePeriodOffsetByIndex({
					periodIndex: target,
					rowHeightPx: 5.5 * rootFontMetrics.pixels,
					viewportHeight: bodyViewportHeight,
					scrollHeight: scrollContainer.scrollHeight
				});

		if (targetOffset === 0) {
			scrollContainer.scrollTop = 0;
			return true;
		}

		if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) {
			return false;
		}

		if (smooth) {
			scrollContainer.scrollTo({ top: targetOffset, behavior: 'smooth' });
		} else {
			scrollContainer.scrollTop = targetOffset;
		}
		return true;
	}

	// A preview reuses the same scrollport for different weeks. Avoid layout
	// reads during scrubbing and keep a cancelled gesture at its original row.
	let lastScrollTop = 0;
	function rememberScroll(event: Event & { currentTarget: HTMLDivElement }) {
		lastScrollTop = event.currentTarget.scrollTop;
		scrollPositions?.set(displayedWeek, lastScrollTop);
	}

	// Restore after the recycled page and its courses have moved, before paint.
	$effect(() => {
		if (!scrollContainer || !scrollPositions || isFitLayout) return;
		const top = scrollPositions.get(displayedWeek) ?? 0;
		if (top !== lastScrollTop) {
			scrollContainer.scrollTop = top;
			lastScrollTop = top;
		}
	});

	$effect(() => {
		if (isFitLayout) {
			centeredFor = null;
			return;
		}
		if (!isCurrentWeek) return;

		const centerKey = displayedWeek;
		if (
			centeredFor === centerKey ||
			scrollPositions?.has(centerKey) ||
			!scrollContainer ||
			bodyViewportHeight === 0
		)
			return;

		const success = scrollToCurrentPeriod(false);
		if (success) {
			centeredFor = centerKey;
		} else {
			const rafId = requestAnimationFrame(() => {
				if (scrollToCurrentPeriod(false)) {
					centeredFor = centerKey;
				}
			});
			return () => cancelAnimationFrame(rafId);
		}
	});

	function dayOfMonth(date: string): string {
		return date.slice(8, 10);
	}

	function expandSlot(key: string) {
		trackEvent('timetable_overlap_expand');
		if (onExpandSlot) {
			onExpandSlot(key);
		} else {
			internalExpandedSlots = new Set([...internalExpandedSlots, key]);
		}
	}

	// All weeks have the same header and sidebar. Observe only the anchor week's
	// scrollport, including scrollbar gutters. Standalone previews measure themselves.
	const bodyScrollAttach: Attachment<HTMLDivElement> = (el) => {
		scrollContainer = el;
		$effect(() => {
			const publish = onViewportResize;
			if (!active || (viewport && !publish)) return;
			return observeResize(el, (entry) => {
				const { width, height } = readResizeEntryBox(entry);
				if (width <= 0 || height <= 0) return;
				if (publish) publish(width, height);
				else localViewport = { width, height };
			});
		});
		return () => {
			if (scrollContainer === el) scrollContainer = undefined;
		};
	};

	let pressedCapsuleEl: HTMLButtonElement | null = null;
	let pressedPointerId: number | null = null;

	function clearPressedCapsule() {
		if (pressedCapsuleEl) {
			setCapsulePressed(pressedCapsuleEl, false);
			pressedCapsuleEl = null;
			pressedPointerId = null;
		}
	}

	function findCapsuleFromTarget(
		target: EventTarget | null
	): { button: HTMLButtonElement; placed: PlacedCourseCapsule } | null {
		const button = (target as HTMLElement | null)?.closest<HTMLButtonElement>(
			'button.course-capsule[data-capsule-key]'
		);
		if (!button) return null;
		const key = button.getAttribute('data-capsule-key');
		if (!key) return null;
		const placed = placedCourseByKey.get(key);
		return placed ? { button, placed } : null;
	}

	function handleGridBodyPointerDown(event: PointerEvent) {
		const hit = findCapsuleFromTarget(event.target);
		if (!hit) return;
		if (!isEditing && !interaction.isDragging) {
			clearPressedCapsule();
			pressedCapsuleEl = hit.button;
			pressedPointerId = event.pointerId;
			setCapsulePressed(hit.button, true);
		}
		const { placed } = hit;
		interaction.handleCourseCardPointerDown(placed.course, event, {
			onLongPress: (_c, pressEvent) => {
				interaction.enterEditFromLongPress(pressEvent);
				if (placed.displayModel.isInDisplayedWeek) {
					startDrag(placed, pressEvent, {
						hapticOnStart: false,
						persistAfterDrop: false,
						waitForMove: true
					});
				}
			},
			onDragStart: (_c, dragEvent) => startDrag(placed, dragEvent, { hapticOnStart: false })
		});
	}

	function handleGridBodyPointerUp(event: PointerEvent) {
		if (pressedPointerId === event.pointerId) clearPressedCapsule();
	}

	function handleGridBodyPointerCancel(event: PointerEvent) {
		if (pressedPointerId === event.pointerId) clearPressedCapsule();
	}

	function handleGridBodyPointerOut(event: PointerEvent) {
		const button = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>(
			'button.course-capsule[data-capsule-key]'
		);
		if (!button) return;
		if (event.relatedTarget && button.contains(event.relatedTarget as Node)) return;
		if (pressedCapsuleEl === button && pressedPointerId === event.pointerId) {
			clearPressedCapsule();
		}
		interaction.notePointerLost(event);
	}

	function handleGridBodyClick(event: MouseEvent) {
		const hit = findCapsuleFromTarget(event.target);
		if (!hit) return;
		interaction.handleCourseCardClick(
			hit.placed.course,
			event,
			isEditing ? undefined : onCourseClick
		);
	}

	function handleGridBodyContextMenu(event: MouseEvent) {
		if (findCapsuleFromTarget(event.target)) {
			event.preventDefault();
		}
	}

	function capturePointer(event: PointerEvent) {
		const targetEl =
			(event.target as HTMLElement | null)?.closest<HTMLElement>('.course-capsule') ??
			(event.currentTarget as HTMLElement | null);
		if (targetEl && typeof targetEl.setPointerCapture === 'function') {
			try {
				targetEl.setPointerCapture(event.pointerId);
			} catch {
				// ignore if pointer is not capturable
			}
		}
	}

	function startDrag(
		placed: PlacedCourseCapsule,
		event: PointerEvent,
		options: { hapticOnStart?: boolean; persistAfterDrop?: boolean; waitForMove?: boolean } = {}
	) {
		if (drop.state.busy || !placed.displayModel.isInDisplayedWeek) return;

		const { hapticOnStart = true, persistAfterDrop = true, waitForMove = false } = options;
		if (hapticOnStart) {
			haptic.light();
		}

		capturePointer(event);

		const initialColIndex = gridModel.visibleDays.findIndex(
			(d) => d.dayOfWeek === placed.course.dayOfWeek
		);

		interaction.beginDrag({
			course: placed.course,
			placed,
			pointerId: event.pointerId,
			week: displayedWeek,
			targetColIndex: initialColIndex >= 0 ? initialColIndex : 0,
			targetDayOfWeek: placed.course.dayOfWeek,
			targetStartPeriod: placed.course.startPeriod,
			persistAfterDrop,
			waitForMove,
			originX: event.clientX,
			originY: event.clientY
		});
	}

	function isPointerOverDeleteZone(clientX: number, clientY: number): boolean {
		const target = document.elementFromPoint(clientX, clientY);
		return target?.closest('.timetable-delete-zone') != null;
	}

	let pendingDragEvent: PointerEvent | null = null;
	let dragFrame = 0;

	function cancelDragFrame() {
		if (dragFrame) cancelAnimationFrame(dragFrame);
		dragFrame = 0;
		pendingDragEvent = null;
	}

	function processDragPointer(event: PointerEvent, allowAutoScroll = true): boolean {
		if (!dragState || event.pointerId !== dragState.pointerId) return false;
		interaction.notePointerMove(event);
		let didScroll = false;
		const containerRect =
			scrollContainer && !isFitLayout ? scrollContainer.getBoundingClientRect() : null;
		const scrollBy = (amount: number) => {
			if (!allowAutoScroll || !scrollContainer || !amount) return;
			const previous = scrollContainer.scrollTop;
			scrollContainer.scrollTop += amount;
			didScroll ||= scrollContainer.scrollTop !== previous;
		};

		const overDeleteZone = isPointerOverDeleteZone(event.clientX, event.clientY);
		if (interaction.setDragOverDeleteZone(overDeleteZone)) {
			haptic.selection();
		}

		const autoScrollEdges = (allowTop: boolean) => {
			if (!containerRect) return;
			const topThreshold = containerRect.top + 48;
			const bottomThreshold = containerRect.bottom - 48;
			if (allowTop && event.clientY < topThreshold) {
				scrollBy(-Math.round(Math.min(1, (topThreshold - event.clientY) / 48) * 12));
			} else if (event.clientY > bottomThreshold) {
				scrollBy(Math.round(Math.min(1, (event.clientY - bottomThreshold) / 48) * 12));
			}
		};

		if (overDeleteZone) {
			autoScrollEdges(false);
			return didScroll;
		}

		if (gridBodyEl) {
			const targetChanged = interaction.updateDragFromPointer(event, {
				gridRect: gridBodyEl.getBoundingClientRect(),
				visibleDays: gridModel.visibleDays,
				displayedPeriodCount: gridModel.displayedPeriodCount
			});
			if (targetChanged && getHostPlatform().isNative) haptic.selection();
		}

		autoScrollEdges(true);
		return didScroll;
	}

	function flushDragFrame() {
		dragFrame = 0;
		const event = pendingDragEvent;
		pendingDragEvent = null;
		if (!event) return;
		if (processDragPointer(event)) {
			pendingDragEvent = event;
			dragFrame = requestAnimationFrame(flushDragFrame);
		}
	}

	function handleWindowPointerMove(event: PointerEvent) {
		if (!dragState || event.pointerId !== dragState.pointerId) return;
		pendingDragEvent = event;
		if (!dragFrame) dragFrame = requestAnimationFrame(flushDragFrame);
	}

	function handleWindowPointerUp(event: PointerEvent) {
		if (!dragState || event.pointerId !== dragState.pointerId) return;
		cancelDragFrame();
		processDragPointer(event, false);
		const session = dragState;
		if (session.overDeleteZone) {
			const current = interaction.endDrag();
			if (current) onRequestWeekDelete?.(current.course, displayedWeek);
			return;
		}

		const current = interaction.endDrag();
		if (current) void drop.submit(current, gridModel.displayedPeriodCount);
	}

	function handleWindowPointerCancel(event: PointerEvent) {
		if (!dragState || event.pointerId !== dragState.pointerId) return;
		cancelDragFrame();
		interaction.cancelDrag();
	}

	const gridGestureHandlers = $derived(
		interaction.createGridHandlers({
			onClickEmpty: () => interaction.exitEdit()
		})
	);

	$effect(() => {
		if (!interactive || !dragState) return;

		const preventTouchScroll = (e: TouchEvent) => {
			if (e.cancelable) {
				e.preventDefault();
			}
		};

		window.addEventListener('touchmove', preventTouchScroll, { passive: false });
		return () => {
			cancelDragFrame();
			window.removeEventListener('touchmove', preventTouchScroll);
		};
	});
</script>

<svelte:window
	onpointermove={interactive && dragState ? handleWindowPointerMove : undefined}
	onpointerup={interactive && dragState ? handleWindowPointerUp : undefined}
	onpointercancel={interactive && dragState ? handleWindowPointerCancel : undefined}
	oncontextmenu={interactive && (dragState || isEditing) ? (e) => e.preventDefault() : undefined}
	ondragstart={interactive ? (e) => e.preventDefault() : undefined}
	ondrop={interactive ? (e) => e.preventDefault() : undefined}
/>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div
	class="relative flex h-full w-full flex-col select-none {solidBgClass}"
	inert={!interactive}
	style="--row-height: {rowHeightCss}; --sidebar-width: 3.25rem"
	onpointerdown={gridGestureHandlers.onpointerdown}
	onpointermove={gridGestureHandlers.onpointermove}
	onpointerup={gridGestureHandlers.onpointerup}
	onpointerleave={gridGestureHandlers.onpointerleave}
	onpointercancel={gridGestureHandlers.onpointercancel}
	onclick={gridGestureHandlers.onclick}
	ondragstart={(e) => e.preventDefault()}
>
	<div
		class="timetable-grid-header flex shrink-0 items-center py-2 {timetableSidebarTintClass(
			hasDynamicBackground
		)}"
	>
		<div
			class="text-body-small flex w-[var(--sidebar-width)] translate-x-[2px] items-center justify-center whitespace-nowrap {timetableTopTextClass()}"
		>
			<span data-adaptive-text="">{timetableMonthLabel(gridModel.monthLabel)}</span>
		</div>
		<div class="flex min-w-0 flex-1">
			{#each gridModel.visibleDays as day (day.dayOfWeek)}
				<div class="flex min-w-0 flex-1 flex-col items-center">
					<span
						data-adaptive-text=""
						class="text-body-small max-w-full truncate {timetableTopTextClass()}"
					>
						{dayOfMonth(day.date)}
					</span>
					<div
						data-adaptive-text={!day.holiday && !day.isToday ? '' : undefined}
						class="{timetableDayColumnDateShellClass()} {timetableDayColumnDateClass(day)}"
					>
						{timetableDayColumnHeaderLabel(day)}
					</div>
				</div>
			{/each}
		</div>
	</div>

	<div
		{@attach bodyScrollAttach}
		onscroll={rememberScroll}
		class="min-h-0 flex-1 {isFitLayout
			? 'overflow-hidden'
			: 'app-scroll-y overflow-y-auto'} {timetableBodyTintClass(hasDynamicBackground)}"
		style="touch-action: pan-y"
		role="region"
		aria-label={hostT('timetable.grid.aria')}
	>
		<div class="flex" style:height="calc(var(--row-height) * {gridModel.displayedPeriodCount})">
			<aside
				aria-label={hostT('timetable.grid.periodsAria')}
				class="shrink-0 {isFitLayout ? 'fit-layout' : ''}"
				style:width="var(--sidebar-width)"
				style:height="calc(var(--row-height) * {gridModel.displayedPeriodCount})"
			>
				{#each gridModel.periods as period (period.index)}
					<div
						class="timetable-period-cell flex h-[var(--row-height)] flex-col items-center justify-center px-1 text-center"
					>
						<span data-adaptive-text="" class={timetablePeriodIndexClass()}>
							{period.index}
						</span>
						<span
							data-adaptive-text=""
							class="period-time text-caption mt-1 font-mono leading-tight {timetableSideTimeClass()}"
						>
							{period.startTime}<br />{period.endTime}
						</span>
					</div>
				{/each}
			</aside>

			<div
				bind:this={gridBodyEl}
				class="timetable-grid-body relative min-w-0 flex-1"
				style:height="calc(var(--row-height) * {gridModel.displayedPeriodCount})"
				onpointerdown={handleGridBodyPointerDown}
				onpointerup={handleGridBodyPointerUp}
				onpointercancel={handleGridBodyPointerCancel}
				onpointerout={handleGridBodyPointerOut}
				onclick={handleGridBodyClick}
				oncontextmenu={handleGridBodyContextMenu}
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
				{#if capsuleLayoutReady}
					{#each placements.items as item (item.key)}
						{const span = $derived(item.geometry.endPeriod - item.geometry.startPeriod + 1)}
						{const isConcealed = $derived(
							item.kind === 'course' && isCourseConcealed(item.course.id)
						)}
						<div
							class="absolute box-border overflow-hidden transition-transform duration-200 ease-out {isConcealed
								? 'opacity-0'
								: ''}"
							style:visibility={
								placements.visible && !placements.visible.has(item) ? 'hidden' : undefined
							}
							style:top="calc((var(--row-height) * {item.geometry.startPeriod - 1}))"
							style:left="{item.geometry.leftPercent}%"
							style:width="{item.geometry.widthPercent}%"
							style:height="calc(var(--row-height) * {span})"
							style:transform={isEditing ? 'scale(0.92)' : 'scale(1)'}
							style:transform-origin="center center"
						>
							{#if item.kind === 'overlap-placeholder'}
								<button
									type="button"
									class="flex h-full w-full items-center justify-center border border-outline-variant/50 bg-surface-variant p-2 text-center"
									style={capsuleCornerAttrs(isEditing ? ALL_CORNERS_ROUNDED : item.corners).style}
									aria-label={buildOverlapPlaceholderAriaLabel(item.count)}
									onclick={() => expandSlot(item.key)}
								>
									<span class="text-on-surface-variant" style:font-size="{item.placeholderPx}px">
										{hostT('timetable.grid.overlap', { count: item.count })}
									</span>
								</button>
							{:else}
								{@render courseCard(item, isEditing ? ALL_CORNERS_ROUNDED : item.corners)}
							{/if}
						</div>
					{/each}
				{/if}
				{#if dropPreview}
					{const span = $derived(dropPreview.course.endPeriod - dropPreview.course.startPeriod + 1)}
					{const periodEnd = $derived(dropPreview.targetStartPeriod + span - 1)}
					{const periodLabel = $derived(
						dropPreview.targetStartPeriod === periodEnd
							? hostT('timetable.reorder.periodSingle', { n: dropPreview.targetStartPeriod })
							: hostT('timetable.reorder.periodRange', {
									start: dropPreview.targetStartPeriod,
									end: periodEnd
								})
					)}
					<!-- One column wide. Keep each axis on its own transition during diagonal drags. -->
					<div
						class="timetable-drop-preview pointer-events-none absolute top-0 left-0 z-20 box-border transition-[translate,transform] duration-100 ease-out"
						style:translate="{dropPreview.targetColIndex * 100}%"
						style:width="{100 / visibleDayCount}%"
						style:height="calc(var(--row-height) * {span})"
						style:transform="translateY(calc(var(--row-height) * {dropPreview.targetStartPeriod -
						1})) scale(0.92)"
						style:transform-origin="center center"
					>
						<div
							class="flex h-full w-full flex-col items-center justify-center gap-1 border-2 border-dashed border-primary bg-primary/20 p-1.5 text-center shadow-inner"
							style={capsuleCornerAttrs(ALL_CORNERS_ROUNDED).style}
						>
							<span class="line-clamp-2 px-1 text-xs font-semibold text-primary">
								{dropPreview.course.name}
							</span>
							<span
								class="inline-flex max-w-full items-center justify-center rounded-full bg-surface-container-highest/90 px-1.5 py-0.5 text-center leading-none font-medium whitespace-nowrap text-on-surface tabular-nums"
							>
								{periodLabel}
							</span>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>

{#snippet courseCard(placed: PlacedCourseCapsule, displayCorners: CapsuleCorners)}
	{const isCurrent = $derived(
		isCurrentCourseCapsule({
			displayModel: placed.displayModel,
			isCurrentWeek,
			todayDayOfWeek,
			currentPeriodIndex: effectivePeriodIndex
		})
	)}
	{const colors = $derived(placed.colors)}
	{const pluginBadges = $derived(courseBadges[placed.course.id] ?? [])}
	{const badgeText = $derived(placed.badgeLabel || pluginBadges[0]?.text)}
	<button
		type="button"
		draggable="false"
		data-capsule-key={placed.key}
		data-current-course={isCurrent ? '' : undefined}
		aria-current={isCurrent ? 'true' : undefined}
		class="course-capsule flex h-full min-h-0 w-full flex-col overflow-hidden border p-2 text-left select-none {isEditing
			? 'cursor-grab active:cursor-grabbing'
			: 'course-capsule--pressable'} {placed.displayModel.isHolidayMuted
			? 'opacity-40'
			: placed.displayModel.isInDisplayedWeek
				? ''
				: 'opacity-45'}"
		style="{capsuleCornerAttrs(displayCorners)
			.style}; --capsule: {colors.background}; --capsule-fg: {colors.text}; touch-action: {isEditing
			? 'none'
			: 'pan-y'}; -webkit-user-drag: none; user-select: none;"
		aria-label={buildCourseCapsuleAriaLabel(placed.course, {
			teacher: placed.teacher,
			isHolidayMuted: placed.displayModel.isHolidayMuted
		})}
	>
		<CourseCapsuleContent item={placed} {badgeText} />
	</button>
{/snippet}

<style>
	/* Layout or paint containment on grid/capsules snaps fractional rem positions to different pixels. */
	.timetable-grid-body,
	.course-capsule {
		contain: style;
	}

	.timetable-grid-header,
	.timetable-period-cell {
		contain: layout style;
	}

	@media (max-height: 600px) {
		.fit-layout .period-time {
			display: none;
		}
	}
</style>
