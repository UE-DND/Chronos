<script lang="ts">
	import { browser } from '$app/env';
	import { appStartup } from '#lib/boot/startup.svelte.ts';
	import { getContext } from 'svelte';
	import { page } from '$app/state';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import type { ShellTabController } from '#lib/shell/shell-tab.svelte.ts';
	import type { TimetableScreenController } from '#lib/timetable/timetable-screen.svelte.ts';
	import ShellTabPanels from '#lib/components/shell/ShellTabPanels.svelte';
	import ShellWallpaper from '#lib/components/shell/ShellWallpaper.svelte';
	import { isShellWallpaperRevealed } from '#lib/components/shell/shell-wallpaper.ts';
	import BottomTabBar from '#lib/components/BottomTabBar.svelte';
	import AdaptiveEdgeBar from '#lib/components/ui/AdaptiveEdgeBar.svelte';
	import TimetableWeekBadge from '#lib/components/timetable/TimetableWeekBadge.svelte';
	import { createPluginUiProps } from '@chronos/ui-kit/plugin-screen/plugin-ui-props.ts';
	import { resolvePluginScreenSlot } from '@chronos/ui-kit/plugin-screen/resolve-plugin-screen-slot.ts';
	import {
		createEdgeBarActions,
		setEdgeBarActions
	} from '@chronos/ui-kit/plugin-screen/edge-bar-actions.svelte.ts';
	import { resolveLocalizedText } from '@chronos/core';
	import { getAppController } from '#lib/services/app-engine.ts';
	import { isShellRoute } from '#lib/navigation/routes.ts';
	import { getNavigationPresentation } from '#lib/navigation/index.ts';

	const shell = getContext<AppShellController>('appShell');
	const shellTab = getContext<ShellTabController>('shellTab');
	const timetableScreen = getContext<TimetableScreenController>('timetableScreen');
	const controller = getAppController();
	const edgeActions = createEdgeBarActions();
	setEdgeBarActions(edgeActions);
	const presentation = getNavigationPresentation();
	const compactLandscape = $derived(shell.state.compactLandscape);
	const activeTab = $derived(
		controller.getSlots('shell.bottom-bar.tab').find((tab) => tab.id === shellTab.activeTabId)
	);
	const activePluginId = $derived(
		activeTab && !activeTab.hostPanel
			? controller.resolveSlotOwner('shell.bottom-bar.tab', activeTab.id)
			: null
	);
	const pluginScreenSlot = $derived(
		activePluginId
			? resolvePluginScreenSlot(
					controller.getSlots('shell.route.screen'),
					activePluginId,
					'index',
					(slotId) => controller.resolveSlotOwner('shell.route.screen', slotId)
				)
			: undefined
	);
	const pluginRail = $derived(pluginScreenSlot?.landscapeRail);
	const railProps = $derived(
		compactLandscape && activePluginId && pluginRail
			? createPluginUiProps(controller, activePluginId, {
					viewId: 'index',
					active: !presentation.state.frozen,
					edgeActions
				})
			: undefined
	);
	const pluginEdgeActions = $derived(
		compactLandscape && activePluginId ? edgeActions.get(activePluginId) : []
	);
	let MountableSlotOutlet = $state.raw<
		typeof import('@chronos/ui-kit/plugin-screen/MountableSlotOutlet.svelte').default | null
	>(null);
	let EdgeBarActionButtons = $state.raw<
		typeof import('#lib/components/ui/EdgeBarActionButtons.svelte').default | null
	>(null);

	$effect(() => {
		if (!(compactLandscape && activePluginId && pluginRail) || MountableSlotOutlet) return;
		void import('@chronos/ui-kit/plugin-screen/MountableSlotOutlet.svelte').then((module) => {
			MountableSlotOutlet = module.default;
		});
	});

	$effect(() => {
		if (pluginEdgeActions.length === 0 || EdgeBarActionButtons) return;
		void import('#lib/components/ui/EdgeBarActionButtons.svelte').then((module) => {
			EdgeBarActionButtons = module.default;
		});
	});
	const pluginTitle = $derived(
		resolveLocalizedText(pluginScreenSlot?.title, '', controller.locale)
	);
	const dropActive = $derived(
		Boolean(
			activeTab?.hostPanel === 'timetable' &&
			timetableScreen.state.isEditing &&
			timetableScreen.interaction.drag?.overDeleteZone
		)
	);
	const wallpaperUri = $derived(shell.state.wallpaperUri);
	const wallpaperRevealed = $derived(
		isShellWallpaperRevealed({
			wallpaperUri,
			timetableSelected: activeTab?.hostPanel === 'timetable',
			hasTimetable: Boolean(timetableScreen.state.currentTimetable)
		})
	);

	const ready = $derived(
		appStartup.state.shellReady ||
			appStartup.state.plugins === 'ready' ||
			appStartup.state.timetableFallback
	);
	let markedVisible = false;

	$effect(() => {
		if (appStartup.state.core !== 'ready') return;
		const pathname = page.url.pathname;
		presentation.syncRoute(pathname);
		if (isShellRoute(pathname)) {
			if (ready) shellTab.init();
			if (ready && !markedVisible) {
				markedVisible = true;
				performance.mark('chronos-timetable-visible');
			}
			return;
		}

		if (presentation.state.shellHostEnabled) return;

		return scheduleIdle(() => {
			presentation.enableShellHost();
			if (ready) shellTab.init();
		});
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

{#if browser && presentation.state.shellHostEnabled}
	<div class="shell-page bg-canvas text-ink">
		<div class="relative h-full">
			{#if wallpaperUri}
				<ShellWallpaper
					uri={wallpaperUri}
					revealed={wallpaperRevealed}
					blurred={timetableScreen.state.isEditing}
				/>
			{/if}

			<div class={['shell-content h-full', presentation.state.skipPaint && 'is-frozen']}>
				<ShellTabPanels {ready} frozen={presentation.state.frozen} />
			</div>
		</div>
		<div
			class={['shell-tab-bar', { hidden: presentation.state.skipPaint }]}
			inert={presentation.state.frozen}
		>
			<AdaptiveEdgeBar kind="shell" alert={dropActive}>
				{#snippet top()}
					{#if activeTab?.hostPanel === 'timetable' && timetableScreen.state.currentTimetable}
						<TimetableWeekBadge screen={timetableScreen} />
					{/if}
					{#if compactLandscape && activePluginId && pluginTitle}
						<h1 class="ui-heading-text edge-bar-title" title={pluginTitle} aria-label={pluginTitle}>
							{pluginTitle}
						</h1>
					{/if}
				{/snippet}
				{#snippet content()}
					{#if compactLandscape && activePluginId && pluginRail && railProps && MountableSlotOutlet}
						{#key activePluginId}
							<MountableSlotOutlet component={pluginRail} props={railProps} class="w-full" />
						{/key}
					{/if}
				{/snippet}
				{#snippet bottom()}
					{#if pluginEdgeActions.length > 0 && EdgeBarActionButtons}
						<EdgeBarActionButtons actions={pluginEdgeActions} orientation="vertical" />
					{/if}
					<BottomTabBar />
				{/snippet}
			</AdaptiveEdgeBar>
		</div>
	</div>
{/if}
