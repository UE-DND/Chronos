<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { appShellScroll } from '../actions/app-scroll';
	import type { EdgeBarAction } from './edge-bar-actions.svelte';
	import type { PluginEdgeActions } from './plugin-ui-props';

	interface Props {
		edgeActions?: PluginEdgeActions;
		actions?: EdgeBarAction[];
		header?: Snippet;
		headerClass?: string;
		compactHeaderClass?: string;
		scrollClass?: string;
		contentClass?: string;
		children: Snippet;
	}

	let {
		edgeActions,
		actions,
		header,
		headerClass = 'relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pt-6 pb-4 backdrop-blur-sm',
		compactHeaderClass = 'ui-section-surface ui-section-surface--comfortable',
		scrollClass = 'ui-page-surface secondary-scroll relative z-0 min-h-0 flex-1 overflow-y-auto',
		contentClass = 'mx-auto flex w-full max-w-lg flex-col gap-4 p-4 pb-[max(1rem,var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))]',
		children
	}: Props = $props();

	const compactLandscape = new MediaQuery('(orientation: landscape) and (max-height: 500px)');

	$effect(() => (actions ? edgeActions?.register(actions) : undefined));
</script>

<div class="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
	{#if header && !compactLandscape.current}
		<header class={headerClass}>
			{@render header()}
		</header>
	{/if}

	<div {@attach fromAction(appShellScroll)} class={scrollClass}>
		<div class={contentClass}>
			{#if header && compactLandscape.current}
				<section class={compactHeaderClass}>
					{@render header()}
				</section>
			{/if}
			{@render children()}
		</div>
	</div>

	{#if actions && actions.length > 0}
		<div class="bottom-bar plugin-bottom-actions">
			<div class="mx-auto flex h-full w-full max-w-lg items-center gap-3">
				{#each actions as action (action.id)}
					<button
						type="button"
						class="ui-btn {action.variant === 'outlined'
							? 'ui-btn-outlined'
							: 'ui-btn-filled'} flex-1"
						disabled={action.disabled}
						onclick={() => void action.onClick()}
					>
						{action.label}
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>
