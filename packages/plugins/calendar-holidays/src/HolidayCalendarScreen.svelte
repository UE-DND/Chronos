<script lang="ts">
	import type { ChronosUiView } from '@chronos/ui-kit';
	import { appLocaleToBcp47, PluginScreenShell, pluginText } from '@chronos/ui-kit';
	import { fromStore } from 'svelte/store';
	import {
		filterHolidaysInTermRange,
		formatCompactDate,
		todayIsoDate,
		type CalendarHoliday,
		type ChronosContext
	} from '@chronos/core';
	import { HOLIDAY_MESSAGES } from './messages';
	import { HOLIDAY_PLUGIN_ID } from './constants';
	import type { HolidayDataSource } from './holiday-sync';
	import {
		getHolidayCalendar,
		isHolidaySyncCancelled,
		syncHolidayCalendarFromHolidayCn
	} from './holiday-sync';

	interface Props {
		controller: ChronosUiView;
		context: ChronosContext;
	}

	let { controller, context }: Props = $props();

	let syncing = $state(false);
	let errorMessage = $state<string | null>(null);

	const ui = $derived(fromStore(controller.snapshot));
	const timetable = $derived(ui.current.currentTimetable);
	const holidayCalendar = $derived.by(() => {
		void ui.current.calendarRevision;
		return timetable ? getHolidayCalendar(context, timetable.id) : undefined;
	});
	const termHolidays = $derived(
		timetable && holidayCalendar
			? filterHolidaysInTermRange(holidayCalendar.holidays, timetable.academicConfig)
			: []
	);
	const groupedHolidays = $derived(groupByMonth(termHolidays));
	const hasSyncedBefore = $derived(Boolean(holidayCalendar?.syncedAt));
	const sourceNotes = $derived(formatSourceNotes(holidayCalendar?.sourceByYear));
	const SOURCE_MESSAGE_KEYS = {
		bundled: 'screen.sync.source.bundled',
		cached: 'screen.sync.source.cached',
		unavailable: 'screen.sync.source.unavailable'
	} as const;

	function pt(key: keyof (typeof HOLIDAY_MESSAGES)['zh-cn'], params?: Record<string, unknown>) {
		void ui.current.slotVersion;
		return pluginText(controller, HOLIDAY_PLUGIN_ID, HOLIDAY_MESSAGES, key, params);
	}

	function groupByMonth(
		holidays: CalendarHoliday[]
	): Array<{ key: string; items: CalendarHoliday[] }> {
		const groups = new Map<string, CalendarHoliday[]>();
		for (const holiday of holidays) {
			const key = holiday.date.slice(0, 7);
			const bucket = groups.get(key) ?? [];
			bucket.push(holiday);
			groups.set(key, bucket);
		}
		return [...groups.entries()].map(([key, items]) => ({ key, items }));
	}

	function formatHolidayRow(holiday: CalendarHoliday, locale: string): string {
		const weekday = new Date(`${holiday.date}T12:00:00`).toLocaleDateString(locale, {
			weekday: 'short'
		});
		return pt('screen.list.row', {
			date: formatCompactDate(holiday.date),
			label: holiday.label,
			weekday
		});
	}

	function formatSyncedAt(syncedAt?: number): string {
		if (!syncedAt) return pt('screen.sync.never');
		const date = new Date(syncedAt);
		const hh = String(date.getHours()).padStart(2, '0');
		const mm = String(date.getMinutes()).padStart(2, '0');
		return pt('screen.sync.last', { time: `${formatCompactDate(todayIsoDate(date))} ${hh}:${mm}` });
	}

	function formatSourceNotes(sourceByYear?: Record<number, HolidayDataSource>): string[] {
		if (!sourceByYear) return [];
		return (['bundled', 'cached', 'unavailable'] as const).flatMap((source) => {
			const years = Object.entries(sourceByYear)
				.filter(([, value]) => value === source)
				.map(([year]) => year)
				.sort();
			return years.length > 0 ? [pt(SOURCE_MESSAGE_KEYS[source], { years: years.join('、') })] : [];
		});
	}

	async function onSync() {
		if (!timetable) {
			errorMessage = pt('screen.error.noTimetable');
			return;
		}
		syncing = true;
		errorMessage = null;
		try {
			const synced = await syncHolidayCalendarFromHolidayCn(context, { force: true });
			if (!synced || context.signal.aborted) return;
			context.actions.notify(pt('screen.notify.synced'), 'info');
		} catch (error) {
			if (isHolidaySyncCancelled(error) || context.signal.aborted) return;
			errorMessage = error instanceof Error ? error.message : pt('screen.error.syncFailed');
		} finally {
			syncing = false;
		}
	}
</script>

<PluginScreenShell>
	<section class="ui-section-surface ui-section-surface--comfortable">
		<div class="ui-section-stack">
			<p class="text-body-medium text-on-surface-variant">{pt('screen.intro.body')}</p>
			<button
				type="button"
				class="ui-btn ui-btn-filled ui-btn-block"
				disabled={syncing || !timetable}
				onclick={onSync}
			>
				{syncing
					? pt('screen.sync.syncing')
					: hasSyncedBefore
						? pt('screen.sync.resync')
						: pt('screen.sync.action')}
			</button>
			{#each sourceNotes as note (note)}
				<p class="text-body-small text-amber-700 dark:text-amber-300">{note}</p>
			{/each}
			<div class="flex items-center justify-between gap-3">
				<a
					class="text-body-small shrink-0 text-primary"
					href="https://github.com/NateScarlet/holiday-cn"
					target="_blank"
					rel="noreferrer"
				>
					{pt('screen.intro.source')}
				</a>
				<p class="text-body-small text-supporting text-right text-on-surface-variant">
					{formatSyncedAt(holidayCalendar?.syncedAt)}
				</p>
			</div>
		</div>
	</section>

	<section class="ui-section-surface ui-section-surface--comfortable">
		<h3 class="text-title-small text-on-surface">{pt('screen.list.heading')}</h3>

		{#if termHolidays.length === 0}
			<p class="text-body-medium py-6 text-center text-on-surface-variant">
				{holidayCalendar?.holidays.length ? pt('screen.list.empty') : pt('screen.list.emptyHint')}
			</p>
		{:else}
			<div class="mt-3 flex flex-col gap-4">
				{#each groupedHolidays as group (group.key)}
					<ul class="divide-y divide-outline/10">
						{#each group.items as holiday (holiday.date)}
							<li class="py-3">
								<span class="text-body-medium text-on-surface"
									>{formatHolidayRow(holiday, appLocaleToBcp47(ui.current.locale))}</span
								>
							</li>
						{/each}
					</ul>
				{/each}
			</div>
		{/if}
	</section>

	{#if errorMessage}
		<p class="text-body-small text-error">{errorMessage}</p>
	{/if}
</PluginScreenShell>
