<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getContext } from 'svelte';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import TimetableDetailsScreen from '#lib/components/timetable/TimetableDetailsScreen.svelte';
	import { TimetableDetailsController } from '#lib/timetable/timetable-details.svelte.ts';

	const { controller } = getContext<AppShellController>('appShell');
	const editor = new TimetableDetailsController(controller, () => goto(resolve('')));

	$effect(() => {
		editor.loadFromTimetable(controller.currentTimetable);
	});
</script>

<SecondaryPageShell title={hostT('route.timetableEdit')} backFallback={{ kind: 'shell' }} flush>
	<TimetableDetailsScreen {editor} />
</SecondaryPageShell>
