import { untrack } from 'svelte';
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

type TimetableShell = {
	state: Pick<AppShellController['state'], 'initialized'>;
	controller: Pick<
		AppShellController['controller'],
		| 'currentTimetable'
		| 'todayIso'
		| 'now'
		| 'resolveHolidays'
		| 'rearrangeCourse'
		| 'deleteCourseForWeek'
	>;
};

export function createTimetableScreen() {
	let shellRef = $state.raw<TimetableShell | null>(null);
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
	let pendingWeekDelete = $state<{
		timetableId: string;
		courseId: string;
		courseName: string;
		week: number;
		saving: boolean;
	} | null>(null);

	const timetable = $derived(shellRef?.controller.currentTimetable ?? null);
	const drop = createTimetableDropController({
		getTimetable: () => timetable,
		save: (id, courseId, change) => shellRef!.controller.rearrangeCourse(courseId, change, id),
		// A storage update can move the pager to a different week without local navigation.
		onContextChange: interaction.exitEdit,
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

	// A layout survives route changes. A gesture or confirmation belongs to just one timetable.
	const timetableId = $derived(timetable?.id ?? null);
	$effect.pre(() => {
		const id = timetableId;
		untrack(() => {
			resetInteractions();
			displayedWeekMemory = displayedWeek;
			displayedWeekTimetableIdMemory = id;
		});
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

	function init(shell: TimetableShell) {
		if (shellRef) return;
		shellRef = shell;
	}

	function resetInteractions() {
		expandedSlots.clear();
		scrubWeek = null;
		pendingWeekDelete = null;
		drop.destroy();
		interaction.destroy();
	}

	function destroy() {
		resetInteractions();
		shellRef = null;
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

	function requestWeekDelete(course: Course, week: number) {
		if (timetableId === null) return;
		pendingWeekDelete = {
			timetableId,
			courseId: course.id,
			courseName: course.name,
			week,
			saving: false
		};
	}

	function cancelWeekDelete() {
		pendingWeekDelete = null;
	}

	async function confirmWeekDelete() {
		const pending = pendingWeekDelete;
		if (!pending || pending.saving) return;
		if (!shellRef || pending.timetableId !== timetableId) {
			pendingWeekDelete = null;
			return;
		}

		pending.saving = true;
		try {
			await shellRef.controller.deleteCourseForWeek(
				pending.courseId,
				pending.week,
				pending.timetableId
			);
		} catch {
			if (pending === pendingWeekDelete) {
				pending.saving = false;
				snackbarKey('transfer.error.saveFailed');
			}
			return;
		}
		trackEvent('timetable_course_delete_week');
		if (pending !== pendingWeekDelete) return;
		pendingWeekDelete = null;
		haptic.warning();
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
		requestWeekDelete,
		cancelWeekDelete,
		confirmWeekDelete
	};
}

export type TimetableScreenController = ReturnType<typeof createTimetableScreen>;
