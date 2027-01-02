<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	/**
	 * Flush secondary-page body: optional pinned header, scrollable stack, optional bottom bar.
	 * Use inside `SecondaryPageShell` with `flush`.
	 */
	import type { Snippet } from 'svelte';
	import EdgeBarActionButtons from '#lib/components/ui/EdgeBarActionButtons.svelte';
	import { appShellScroll, getEdgeBarActions, type EdgeBarAction } from '@chronos/ui-kit';

	let {
		children,
		header,
		footer,
		actions,
		class: className = ''
	}: {
		children?: Snippet;
		header?: Snippet;
		footer?: Snippet;
		actions?: readonly EdgeBarAction[];
		class?: string;
	} = $props();

	const edgeActions = getEdgeBarActions();
	$effect(() => edgeActions?.register('page', actions ?? []));
</script>

<div class="flex h-full min-h-0 flex-1 flex-col overflow-hidden {className}">
	{#if header}
		<header
			class="relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pt-3 pb-4 backdrop-blur-sm"
		>
			{@render header()}
		</header>
	{/if}

	<div
		{@attach fromAction(appShellScroll)}
		class="ui-page-surface secondary-scroll relative z-0 min-h-0 flex-1 overflow-y-auto"
	>
		<div class="ui-screen-stack mx-auto w-full max-w-lg">
			{@render children?.()}
		</div>
	</div>

	{#if actions?.length || footer}
		<div class="form-bottom-actions">
			<div class="bottom-bar relative z-10 w-full">
				<div class="mx-auto flex h-full w-full max-w-lg items-center">
					{#if actions?.length}
						<EdgeBarActionButtons {actions} orientation="horizontal" />
					{:else}
						{@render footer?.()}
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>
