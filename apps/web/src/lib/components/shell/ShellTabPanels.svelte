<script lang="ts">
	import { browser } from '$app/env';
	import { getContext } from 'svelte';
	import type { Component, Snippet } from 'svelte';
	import { openCourseDetail } from '#lib/timetable/course-detail.svelte.ts';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import type { ShellTabController } from '#lib/shell/shell-tab.svelte.ts';
	import type { TimetableScreenController } from '#lib/timetable/timetable-screen.svelte.ts';
	import TimetableScreen from '#lib/components/timetable/TimetableScreen.svelte';
	import EmptyTimetableState from '#lib/components/timetable/EmptyTimetableState.svelte';
	import LoadingIndicator from '#lib/components/ui/LoadingIndicator.svelte';
	import { isReducedMotionActive } from '@chronos/ui-kit/motion/motion.ts';
	import { getAppController } from '#lib/services/app-engine.ts';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import TopAppBar from '#lib/components/TopAppBar.svelte';

	interface Props {
		ready: boolean;
		frozen?: boolean;
	}

	let { ready, frozen = false }: Props = $props();

	const shellTab = getContext<ShellTabController>('shellTab');
	const shell = getContext<AppShellController>('appShell');
	const screen = getContext<TimetableScreenController>('timetableScreen');
	const controller = getAppController();

	const activeTabId = $derived(shellTab.activeTabId);
	const tabs = $derived(controller.getSlots('shell.bottom-bar.tab'));
	const timetableTabId = $derived(tabs.find((tab) => tab.hostPanel === 'timetable')?.id);
	const mineTabId = $derived(tabs.find((tab) => tab.hostPanel === 'mine')?.id);
	const timetableSelected = $derived(Boolean(timetableTabId && activeTabId === timetableTabId));
	const mineSelected = $derived(Boolean(mineTabId && activeTabId === mineTabId));
	const timetableActive = $derived(!frozen && timetableSelected);
	const mineActive = $derived(!frozen && mineSelected);
	const timetableMounted = $derived(
		Boolean(timetableTabId && shellTab.mountedTabIds.has(timetableTabId))
	);
	const mineMounted = $derived(Boolean(mineTabId && shellTab.mountedTabIds.has(mineTabId)));
	const mountedPluginTabs = $derived(
		tabs.filter((tab) => !tab.hostPanel && shellTab.mountedTabIds.has(tab.id))
	);

	let MineScreen = $state<Component<{ shell: AppShellController }> | null>(null);
	let PluginScreenContainer = $state<Component<{
		controller: ReturnType<typeof getAppController>;
		pluginId: string;
		active?: boolean;
	}> | null>(null);

	$effect(() => {
		if (mineMounted && !MineScreen) {
			void import('#lib/components/mine/MineScreen.svelte').then((module) => {
				MineScreen = module.default;
			});
		}
	});

	$effect(() => {
		if (mountedPluginTabs.length > 0 && !PluginScreenContainer) {
			void import('@chronos/ui-kit/plugin-screen/PluginScreenContainer.svelte').then((module) => {
				PluginScreenContainer = module.default;
			});
		}
	});

	$effect(() => {
		if (!ready || frozen) return;
		const tabId = timetableTabId;
		if (!tabId || activeTabId === tabId || shellTab.mountedTabIds.has(tabId)) return;
		return scheduleIdle(() => {
			shellTab.warmup(tabId);
		});
	});

	let mineScrollEl = $state<HTMLElement | null>(null);
	let wasMineSelected = false;

	$effect(() => {
		if (mineSelected && !wasMineSelected && mineScrollEl) {
			mineScrollEl.scrollTop = 0;
			wasMineSelected = true;
		} else if (!mineSelected) {
			wasMineSelected = false;
		}
	});

	$effect(() => {
		const req = shellTab.scrollTopRequest;
		if (req && mineTabId && req.id === mineTabId && mineScrollEl) {
			mineScrollEl.scrollTo({
				top: 0,
				behavior: isReducedMotionActive() ? 'auto' : 'smooth'
			});
		}
	});

	function scheduleIdle(callback: () => void): () => void {
		if (typeof requestIdleCallback === 'function') {
			const id = requestIdleCallback(callback, { timeout: 1000 });
			return () => cancelIdleCallback(id);
		}
		const id = setTimeout(callback, 0);
		return () => clearTimeout(id);
	}
</script>

{#snippet loading()}
	<div class="flex min-h-[60vh] items-center justify-center p-4">
		<LoadingIndicator />
	</div>
{/snippet}

{#if !browser || !ready}
	{@render loading()}
{:else}
	<div class="relative h-full overflow-hidden">
		{#if timetableMounted}
			<div
				class={[
					'shell-tab-panel absolute inset-0 overflow-hidden',
					timetableSelected ? 'z-10' : 'pointer-events-none z-0'
				]}
				hidden={!timetableSelected}
				inert={!timetableActive}
				aria-hidden={!timetableSelected}
			>
				{@render timetablePanel()}
			</div>
		{/if}
		{#if mineMounted}
			<div
				class={[
					'shell-tab-panel absolute inset-0 flex flex-col overflow-hidden',
					mineSelected ? 'z-10' : 'pointer-events-none z-0'
				]}
				hidden={!mineSelected}
				inert={!mineActive}
				aria-hidden={!mineSelected}
			>
				<TopAppBar title={hostT('mine.title')} class="shrink-0" />
				<div
					bind:this={mineScrollEl}
					class="ui-page-surface mine-menu-background app-scroll-y native-overscroll-y min-h-0 flex-1 overflow-y-auto"
				>
					{@render minePanel()}
				</div>
			</div>
		{/if}
		{#each mountedPluginTabs as tab (tab.id)}
			{const ownerId = $derived(controller.resolveSlotOwner('shell.bottom-bar.tab', tab.id))}
			{const pluginSelected = $derived(activeTabId === tab.id)}
			{const pluginActive = $derived(!frozen && pluginSelected)}
			<div
				class={[
					'shell-tab-panel shell-plugin-tab-panel absolute inset-0 overflow-hidden',
					pluginSelected ? 'z-10' : 'pointer-events-none z-0'
				]}
				hidden={!pluginSelected}
				inert={!pluginActive}
				aria-hidden={!pluginSelected}
			>
				{#if ownerId && PluginScreenContainer}
					<PluginScreenContainer {controller} pluginId={ownerId} active={pluginActive} />
				{:else}
					{@render loading()}
				{/if}
			</div>
		{/each}
	</div>
{/if}

{#snippet timetablePanel()}
	{#if screen.state.hasLoadedAppState && !screen.state.currentTimetable}
		<EmptyTimetableState />
	{:else if screen.state.hasLoadedAppState}
		<TimetableScreen {screen} active={timetableActive} onCourseClick={openCourseDetail} />
	{:else}
		{@render loading()}
	{/if}
{/snippet}

{#snippet minePanel()}
	{#if MineScreen}
		<MineScreen {shell} />
	{:else}
		{@render loading()}
	{/if}
{/snippet}

<style>
	/* Later plugin utilities must not override the inactive panel's display. */
	.shell-tab-panel[hidden] {
		display: none;
	}
</style>
