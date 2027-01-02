import { SvelteSet } from 'svelte/reactivity';
import { trackEvent } from '#lib/client/analytics.ts';
import {
	AcademicCalendarService,
	currentTimeMinutes,
	findCurrentPeriodIndex,
	parsePeriodRanges,
	todayIsoDate,
	type Course
} from '@chronos/core';
import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';
import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
import {
	academicBounds,
	buildWeekList,
	clampDisplayedWeek,
	resolveDisplayedWeek
} from './week-navigation';
import { createWeekViewport } from './week-viewport';
import { createTimetableInteraction } from './timetable-interaction.svelte';
import { createTimetableDropController } from './timetable-drop.svelte';
import { haptic } from '#lib/haptic/haptic.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';

const calendarService = new AcademicCalendarService();

let sharedTimetableScreen: TimetableScreenController | null = null;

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
	let scrubWeek = $state<number | null>(null);
	let displayedWeekMemory = $state(1);
	let displayedWeekTimetableIdMemory = $state<string | null>(null);
	let pendingWeekDelete = $state<{ course: Course; week: number } | null>(null);

	const timetable = $derived(shellRef?.controller.currentTimetable ?? null);
	const drop = createTimetableDropController({
		getTimetable: () => timetable,
		save: (id, courseId, change) => shellRef!.controller.rearrangeCourse(courseId, change, id),
		onError: () => snackbarKey('transfer.error.saveFailed'),
		onSaved: () => trackEvent('timetable_course_reorder')
	});

	const today = $derived(shellRef?.controller.todayIso ?? todayIsoDate());
	const academicWeek = $derived(
		calendarService.calculateAcademicWeek(today, timetable?.academicConfig)
	);
	const displayedWeek = $derived(
		resolveDisplayedWeek(
			timetable,
			displayedWeekMemory,
			displayedWeekTimetableIdMemory,
			academicWeek
		)
	);
	const bounds = $derived(academicBounds(timetable));
	const weeks = $derived(buildWeekList(bounds.startWeek, bounds.endWeek));
	const weekViewport = $derived(
		timetable && shellRef
			? createWeekViewport({
					timetable,
					holidays: shellRef.controller.resolveHolidays(timetable),
					todayIso: today,
					academicCalendarService: calendarService
				})
			: null
	);

	$effect(() => {
		const timetableId = timetable?.id ?? null;
		if (displayedWeekTimetableIdMemory === timetableId) return;
		displayedWeekMemory = displayedWeek;
		displayedWeekTimetableIdMemory = timetableId;
	});

	const hasLoadedAppState = $derived(shellRef?.state.initialized ?? false);
	const parsedPeriods = $derived(parsePeriodRanges(timetable?.academicConfig.periodTimes ?? []));
	const nowMinutes = $derived(currentTimeMinutes(shellRef?.controller.now ?? new Date()));
	const currentPeriodIndex = $derived(
		findCurrentPeriodIndex(parsedPeriods, nowMinutes, 'withinDay')
	);
	const scrollPeriodIndex = $derived(findCurrentPeriodIndex(parsedPeriods, nowMinutes));

	const state = {
		get currentTimetable() {
			return timetable;
		},
		get hasLoadedAppState() {
			return hasLoadedAppState;
		},
		get today() {
			return today;
		},
		get academicWeek() {
			return academicWeek;
		},
		get navigationRevision() {
			return navigationRevision;
		},
		get displayedWeek() {
			return scrubWeek ?? displayedWeek;
		},
		get pagerWeek() {
			return displayedWeek;
		},
		get isScrubbing() {
			return scrubWeek !== null;
		},
		get startWeek() {
			return bounds.startWeek;
		},
		get endWeek() {
			return bounds.endWeek;
		},
		get weeks() {
			return weeks;
		},
		get currentPeriodIndex() {
			return currentPeriodIndex;
		},
		get scrollPeriodIndex() {
			return scrollPeriodIndex;
		},
		get expandedSlots(): ReadonlySet<string> {
			return expandedSlots;
		},
		get isEditing() {
			return interaction.isEditing;
		},
		get weekViewport() {
			return weekViewport;
		}
	};

	function init(shell: AppShellController) {
		if (shellRef) return;
		shellRef = shell;
	}

	function destroy() {
		drop.destroy();
		shellRef = null;
		interaction.destroy();
	}

	function setDisplayedWeek(week: number) {
		if (!timetable) return;
		interaction.exitEdit();
		const { startWeek, endWeek } = bounds;
		if (week === displayedWeek) navigationRevision++;
		displayedWeekMemory = clampDisplayedWeek(week, startWeek, endWeek);
		displayedWeekTimetableIdMemory = timetable.id;
	}

	function jumpToCurrentWeek() {
		if (!timetable) return;
		trackEvent('timetable_week_jump_current');
		setDisplayedWeek(academicWeek);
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
		destroy,
		previewWeek(week: number | null) {
			scrubWeek = week;
		},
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
