<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { ArrowBack } from '#lib/icons/index.ts';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import TopAppBar from '#lib/components/TopAppBar.svelte';
	import { haptic } from '#lib/haptic/haptic.ts';
	import { navigateBack, type BackFallback } from '#lib/navigation/index.ts';
	import { registerPageBackFallback } from '#lib/navigation/nav-coordinator.ts';
	import {
		appShellScroll,
		MountableSlotOutlet,
		createEdgeBarActions,
		createPluginUiProps,
		setEdgeBarActions
	} from '@chronos/ui-kit';
	import type { ChronosMountable } from '@chronos/core';
	import { MediaQuery } from 'svelte/reactivity';
	import { getAppController } from '#lib/services/app-engine.ts';
	import AdaptiveEdgeBar from '#lib/components/ui/AdaptiveEdgeBar.svelte';
	import EdgeBarActionButtons from '#lib/components/ui/EdgeBarActionButtons.svelte';

	let {
		title,
		backFallback = { kind: 'shell' },
		actions,
		landscapeRail,
		railPluginId,
		railViewId = 'index',
		flush = false,
		children
	}: {
		title: string;
		backFallback?: BackFallback;
		actions?: import('svelte').Snippet;
		landscapeRail?: ChronosMountable;
		railPluginId?: string;
		railViewId?: string;
		flush?: boolean;
		children?: import('svelte').Snippet;
	} = $props();

	const controller = getAppController();
	const edgeActions = createEdgeBarActions();
	const compactLandscape = new MediaQuery('(orientation: landscape) and (max-height: 500px)');
	setEdgeBarActions(edgeActions);
	const railProps = $derived(
		railPluginId
			? createPluginUiProps(controller, railPluginId, {
					viewId: railViewId,
					active: true,
					edgeActions
				})
			: undefined
	);

	$effect(() => {
		return registerPageBackFallback(backFallback);
	});

	function handleBack(event: MouseEvent) {
		event.preventDefault();
		haptic.light();
		navigateBack(backFallback);
	}
</script>

<div
	class="secondary-page relative z-[var(--z-secondary-page)] flex h-full min-h-0 flex-col overflow-hidden bg-canvas"
>
	<TopAppBar {title} {actions} class="shrink-0">
		{#snippet leading()}
			<IconButton ariaLabel={hostT('ui.nav.back')} onclick={handleBack}>
				<ArrowBack class="size-6 text-on-surface" />
			</IconButton>
		{/snippet}
	</TopAppBar>
	{#if flush}
		<main class="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
			{@render children?.()}
		</main>
	{:else}
		<main
			{@attach fromAction(appShellScroll)}
			class="ui-page-surface secondary-scroll min-h-0 w-full flex-1 overflow-y-auto"
		>
			<div class="mx-auto w-full max-w-lg p-4">{@render children?.()}</div>
		</main>
	{/if}
	<AdaptiveEdgeBar kind="secondary">
		{#snippet top()}
			<IconButton ariaLabel={hostT('ui.nav.back')} onclick={handleBack}>
				<ArrowBack class="size-6 text-on-surface" />
			</IconButton>
			<h1 class="ui-heading-text edge-bar-title" {title} aria-label={title}>{title}</h1>
		{/snippet}
		{#snippet content()}
			{#if compactLandscape.current && landscapeRail && railProps}
				{#key `${railPluginId}/${railViewId}`}
					<MountableSlotOutlet component={landscapeRail} props={railProps} class="w-full" />
				{/key}
			{/if}
		{/snippet}
		{#snippet bottom()}
			{#if actions}
				<div class="edge-bar-top-actions">{@render actions()}</div>
			{/if}
			{#if edgeActions.get(railPluginId ?? 'page').length > 0}
				<EdgeBarActionButtons
					actions={edgeActions.get(railPluginId ?? 'page')}
					orientation="vertical"
				/>
			{/if}
		{/snippet}
	</AdaptiveEdgeBar>
</div>
