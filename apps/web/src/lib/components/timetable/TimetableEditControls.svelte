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

{#snippet sideAction(label: string, Icon: typeof EditNote, onclick: () => void)}
	<Button
		variant={compactLandscape ? 'text' : 'outlined'}
		class="edit-bottom-bar-action min-w-0"
		aria-label={label}
		title={label}
		{onclick}
	>
		{#if compactLandscape}
			<Icon class="size-6" aria-hidden="true" />
		{:else}
			{label}
		{/if}
	</Button>
{/snippet}

{@render sideAction(hostT('timetable.edit.aria'), EditNote, onEdit)}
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
{@render sideAction(hostT('timetable.details.section.display'), TuneFill, onLayout)}
