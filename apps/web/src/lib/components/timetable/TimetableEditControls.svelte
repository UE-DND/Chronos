<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { Add, EditNote, TuneFill } from '#lib/icons/index.ts';

	let {
		hasTimetable,
		compactLandscape = false,
		onEdit,
		onAdd,
		onLayout
	}: {
		hasTimetable: boolean;
		compactLandscape?: boolean;
		onEdit: () => void;
		onAdd: () => void;
		onLayout: () => void;
	} = $props();
</script>

<Button
	variant={compactLandscape ? 'text' : 'outlined'}
	class="edit-bottom-bar-action min-w-0"
	aria-label={hostT('timetable.edit.aria')}
	title={hostT('timetable.edit.aria')}
	onclick={onEdit}
>
	{#if compactLandscape}
		<EditNote class="size-6" aria-hidden="true" />
	{:else}
		{hostT('timetable.edit.aria')}
	{/if}
</Button>
{#if hasTimetable}
	<Button
		variant="filled"
		class="edit-bottom-bar-action edit-bottom-bar-add-action min-w-0"
		aria-label={hostT('course.add')}
		title={hostT('course.add')}
		onclick={onAdd}
	>
		<Add class="size-6" aria-hidden="true" />
	</Button>
{/if}
<Button
	variant={compactLandscape ? 'text' : 'outlined'}
	class="edit-bottom-bar-action min-w-0"
	aria-label={hostT('timetable.details.section.display')}
	title={hostT('timetable.details.section.display')}
	onclick={onLayout}
>
	{#if compactLandscape}
		<TuneFill class="size-6" aria-hidden="true" />
	{:else}
		{hostT('timetable.details.section.display')}
	{/if}
</Button>
