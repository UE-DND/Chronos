<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { getContext } from 'svelte';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import type { TimetableViewPrefs } from '@chronos/core';
	import BottomSheet from '#lib/components/ui/BottomSheet.svelte';
	import MineRow from '#lib/components/mine/MineRow.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { createViewPrefsSaver } from '#lib/timetable/view-prefs-save.ts';
	import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';

	let {
		open = $bindable(false)
	}: {
		open?: boolean;
	} = $props();

	const shell = getContext<AppShellController>('appShell');
	const persistedPrefs = $derived(shell.controller.currentTimetable?.viewPrefs);
	let localPrefs = $state<TimetableViewPrefs | null>(null);
	const viewPrefs = $derived(localPrefs ?? persistedPrefs);

	const saver = createViewPrefsSaver(async (prefs) => {
		const timetableId = shell.controller.currentTimetable?.id;
		if (!timetableId) return;
		try {
			await shell.controller.updateTimetableDetails(timetableId, { viewPrefs: prefs });
		} catch (error) {
			localPrefs = null;
			snackbarKey('transfer.error.saveFailed', undefined, undefined, 4000, 'assertive');
			throw error;
		}
	});

	function setPref(key: keyof TimetableViewPrefs, next: boolean) {
		const base = viewPrefs;
		if (!base) return;
		localPrefs = saver.apply(base, { [key]: next });
	}

	function handleOpenChangeComplete(isOpen: boolean) {
		if (!isOpen) localPrefs = null;
	}
</script>

<BottomSheet
	bind:open
	title={hostT('timetable.details.section.display')}
	onOpenChangeComplete={handleOpenChangeComplete}
>
	{#if viewPrefs}
		<div class="px-4">
			<div class="ui-section-surface">
				{#snippet toggle(key: keyof TimetableViewPrefs, title: string)}
					<MineRow label {title}>
						{#snippet trailing()}
							<Switch checked={viewPrefs[key]} onCheckedChange={(value) => setPref(key, value)} />
						{/snippet}
					</MineRow>
				{/snippet}

				{@render toggle('showSaturday', hostT('timetable.details.showSaturday'))}
				{@render toggle('showSunday', hostT('timetable.details.showSunday'))}
				{@render toggle('showNonCurrentWeekCourses', hostT('timetable.details.showNonCurrentWeek'))}
			</div>
		</div>
	{/if}
</BottomSheet>
