import { SvelteSet } from 'svelte/reactivity';
import { trackEvent } from '#lib/client/analytics.ts';
import {
	AcademicCalendarService,
	currentTimeMinutes,
	findCurrentPeriodIndex,
	formatWeekDateRange,
	parsePeriodRanges,
	todayIsoDate,
	type Course,
	type ReadonlyTimetable,
	type TimetableCourseDisplayModel,
	type TimetableGridModel,
	type TimetableWeekLayoutResult
} from '@chronos/core';
import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';
import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
import {
	academicBounds,
	buildWeekList,
	clampDisplayedWeek,
	resolveDisplayedWeek,
	slideIndexFromWeek,
	WEEK_PAGER_NEIGHBOR_RADIUS
} from './week-navigation';
import { buildWeekViewport, createWeekLayoutCache } from './week-viewport';
import { createTimetableInteraction } from './timetable-interaction.svelte';
import { createTimetableDropController } from './timetable-drop.svelte';
import { haptic } from '#lib/haptic/haptic.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';

const calendarService = new AcademicCalendarService();

let sharedTimetableScreen: TimetableScreenController | null = null;

interface TimetableScreenState {
	currentTimetable: ReadonlyTimetable | null;
	hasLoadedAppState: boolean;
	today: string;
	academicWeek: number;
	displayedWeek: number;
	navigationRevision: number;
	displayedWeekTimetableId: string | null;
	startWeek: number;
	endWeek: number;
	weeks: number[];
	slideIndex: number;
	weekRangeText: string;
	isCurrentWeek: boolean;
	currentPeriodIndex: number | null;
	scrollPeriodIndex: number | null;
	expandedSlots: ReadonlySet<string>;
	isEditing: boolean;
	weekGridModels: Map<number, TimetableGridModel>;
	weekCourseDisplayModels: Map<number, TimetableCourseDisplayModel[]>;
	weekLayouts: Map<number, TimetableWeekLayoutResult>;
}

export function getTimetableScreen(): TimetableScreenController {
	sharedTimetableScreen ??= createTimetableScreen();
	return sharedTimetableScreen;
}

function createTimetableScreen() {
	let shellRef = $state<AppShellController | null>(null);
	const expandedSlots = new SvelteSet<string>();
	const interaction = createTimetableInteraction({
		onLongPressFeedback: () => {
			if (!drop.state.busy && getHostPlatform().isNative) {
				haptic.heavy();
			}
		}
	});
	let navigationRevision = $state(0);
	let displayedWeekMemory = $state(1);
	let displayedWeekTimetableIdMemory = $state<string | null>(null);
	let pendingWeekDelete = $state<{ course: Course; week: number } | null>(null);

	const drop = createTimetableDropController({
		getTimetable: currentTimetable,
		save: (id, courseId, change) => shellRef!.controller.rearrangeCourse(courseId, change, id),
		onError: () => snackbarKey('transfer.error.saveFailed'),
		onSaved: () => trackEvent('timetable_course_reorder')
	});

	const layoutCache = createWeekLayoutCache();

	function currentTimetable(): ReadonlyTimetable | null {
		return shellRef?.controller.currentTimetable ?? null;
	}

	const navigation = $derived.by(() => {
		const shell = shellRef;
		const today = shell?.controller.todayIso ?? todayIsoDate();
		const timetable = currentTimetable();
		const academicWeek = calendarService.calculateAcademicWeek(today, timetable?.academicConfig);
		const displayedWeek = resolveDisplayedWeek(
			timetable,
			displayedWeekMemory,
			displayedWeekTimetableIdMemory,
			academicWeek
		);
		const { startWeek, endWeek } = academicBounds(timetable);
		return {
			timetable,
			today,
			academicWeek,
			displayedWeek,
			startWeek,
			endWeek,
			weeks: buildWeekList(startWeek, endWeek)
		};
	});

	const weekViewport = $derived.by(() => {
		const { timetable, displayedWeek, today } = navigation;
		void expandedSlots.size;
		void [...expandedSlots];
		return buildWeekViewport(
			{
				timetable,
				holidays: timetable && shellRef ? shellRef.controller.resolveHolidays(timetable) : [],
				todayIso: today,
				displayedWeek,
				expandedSlotKeys: expandedSlots,
				viewportRadius: WEEK_PAGER_NEIGHBOR_RADIUS,
				academicCalendarService: calendarService
			},
			layoutCache
		);
	});

	$effect(() => {
		const timetable = currentTimetable();
		const timetableId = timetable?.id ?? null;
		if (displayedWeekTimetableIdMemory === timetableId) return;

		const shell = shellRef;
		const today = shell?.controller.todayIso ?? todayIsoDate();
		const academicWeek = calendarService.calculateAcademicWeek(today, timetable?.academicConfig);
		displayedWeekMemory = resolveDisplayedWeek(
			timetable,
			displayedWeekMemory,
			displayedWeekTimetableIdMemory,
			academicWeek
		);
		displayedWeekTimetableIdMemory = timetableId;
	});

	const hasLoadedAppState = $derived(shellRef?.state.initialized ?? false);
	const isCurrentWeek = $derived(navigation.displayedWeek === navigation.academicWeek);
	const slideIndex = $derived(
		slideIndexFromWeek(navigation.startWeek, navigation.displayedWeek, navigation.weeks.length)
	);
	const weekRangeText = $derived(
		formatWeekDateRange(
			navigation.timetable?.academicConfig,
			navigation.displayedWeek,
			navigation.today,
			navigation.timetable?.viewPrefs,
			calendarService
		)
	);
	const parsedPeriods = $derived(
		parsePeriodRanges(navigation.timetable?.academicConfig.periodTimes ?? [])
	);
	const nowMinutes = $derived(currentTimeMinutes(shellRef?.controller.now ?? new Date()));
	const currentPeriodIndex = $derived(
		findCurrentPeriodIndex(parsedPeriods, nowMinutes, 'withinDay')
	);
	const scrollPeriodIndex = $derived(findCurrentPeriodIndex(parsedPeriods, nowMinutes));

	const state: TimetableScreenState = {
		get currentTimetable() {
			return navigation.timetable;
		},
		get hasLoadedAppState() {
			return hasLoadedAppState;
		},
		get today() {
			return navigation.today;
		},
		get academicWeek() {
			return navigation.academicWeek;
		},
		get navigationRevision() {
			return navigationRevision;
		},
		get displayedWeek() {
			return navigation.displayedWeek;
		},
		get displayedWeekTimetableId() {
			return displayedWeekTimetableIdMemory;
		},
		get startWeek() {
			return navigation.startWeek;
		},
		get endWeek() {
			return navigation.endWeek;
		},
		get weeks() {
			return navigation.weeks;
		},
		get slideIndex() {
			return slideIndex;
		},
		get weekRangeText() {
			return weekRangeText;
		},
		get isCurrentWeek() {
			return isCurrentWeek;
		},
		get currentPeriodIndex() {
			return currentPeriodIndex;
		},
		get scrollPeriodIndex() {
			return scrollPeriodIndex;
		},
		get expandedSlots() {
			return expandedSlots;
		},
		get isEditing() {
			return interaction.isEditing;
		},
		get weekGridModels() {
			return weekViewport.weekGridModels;
		},
		get weekCourseDisplayModels() {
			return weekViewport.weekCourseDisplayModels;
		},
		get weekLayouts() {
			return weekViewport.weekLayouts;
		}
	};

	function init(shell: AppShellController) {
		if (shellRef) return;
		shellRef = shell;
	}

	function refresh() {
		layoutCache.invalidateAll();
	}

	function destroy() {
		drop.destroy();
		shellRef = null;
		interaction.destroy();
	}

	function setDisplayedWeek(week: number) {
		const timetable = currentTimetable();
		if (!timetable) return;
		interaction.exitEdit();
		const { startWeek, endWeek } = academicBounds(timetable);
		if (week === navigation.displayedWeek) navigationRevision++;
		displayedWeekMemory = clampDisplayedWeek(week, startWeek, endWeek);
		displayedWeekTimetableIdMemory = timetable.id;
	}

	function jumpToCurrentWeek() {
		const timetable = currentTimetable();
		if (!timetable) return;
		trackEvent('timetable_week_jump_current');
		setDisplayedWeek(
			calendarService.calculateAcademicWeek(
				shellRef?.controller.todayIso ?? '',
				timetable.academicConfig
			)
		);
	}

	function expandSlot(slotKey: string) {
		expandedSlots.add(slotKey);
	}

	function collapseSlot(slotKey: string) {
		expandedSlots.delete(slotKey);
	}

	function isSlotExpanded(slotKey: string): boolean {
		return expandedSlots.has(slotKey);
	}

	function setEditing(editing: boolean) {
		if (editing) interaction.enterEdit();
		else interaction.exitEdit();
	}

	function toggleEditing() {
		interaction.toggleEditing();
	}

	function requestWeekDelete(course: Course, week: number) {
		pendingWeekDelete = { course, week };
	}

	function cancelWeekDelete() {
		pendingWeekDelete = null;
	}

	async function confirmWeekDelete() {
		const pending = pendingWeekDelete;
		if (!pending) return;

		const timetable = currentTimetable();
		if (!timetable) {
			pendingWeekDelete = null;
			return;
		}

		try {
			await shellRef?.controller.deleteCourseForWeek(pending.course.id, pending.week, timetable.id);
			pendingWeekDelete = null;
			trackEvent('timetable_course_delete_week');
			haptic.warning();
		} catch {
			snackbarKey('transfer.error.saveFailed');
		}
	}

	return {
		get state() {
			return state;
		},
		get interaction() {
			return interaction;
		},
		get pendingWeekDelete() {
			return pendingWeekDelete;
		},
		drop,
		init,
		refresh,
		destroy,
		setDisplayedWeek,
		jumpToCurrentWeek,
		expandSlot,
		collapseSlot,
		isSlotExpanded,
		setEditing,
		toggleEditing,
		requestWeekDelete,
		cancelWeekDelete,
		confirmWeekDelete
	};
}

export type TimetableScreenController = ReturnType<typeof createTimetableScreen>;
