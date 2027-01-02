<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getContext } from 'svelte';
	import TimetableEditBar from './timetable/TimetableEditBar.svelte';
	import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';
	import type { BottomTabSlotContribution } from '@chronos/core';
	import { HOST_DEFAULT_ICON_THEME_ID, resolveLocalizedText } from '@chronos/core';
	import type { AppShellController } from '#lib/app/app-shell.svelte.ts';
	import type { TimetableScreenController } from '#lib/timetable/timetable-screen.svelte.ts';
	import type { ShellTabController } from '#lib/shell/shell-tab.svelte.ts';
	import { getAppController, getAppEngine } from '#lib/services/app-engine.ts';

	import {
		CORE_TAB_ICON_MAP,
		extractRegistryIconId,
		resolveShellIconFromMap,
		shellIconSizeClass,
		type ShellIconMap
	} from '#lib/shell/tab-bar-icons.ts';
	import ShellSvgIcon from '#lib/shell/ShellSvgIcon.svelte';
	import { haptic } from '#lib/haptic/haptic.ts';
	import { getNavigableTabs } from '#lib/shell/resolve-navigation-tab.ts';
	import { trackEvent } from '#lib/client/analytics.ts';

	const shell = getContext<AppShellController>('appShell');
	const timetableScreen = getContext<TimetableScreenController>('timetableScreen');
	const shellTab = getContext<ShellTabController>('shellTab');
	const controller = getAppController();

	const sortedTabs = $derived(getNavigableTabs(controller));
	const compactLandscape = $derived(shell.state.compactLandscape);
	const displayedTabs = $derived(compactLandscape ? sortedTabs.toReversed() : sortedTabs);
	const activeTabId = $derived(shellTab.activeTabId);
	const isEditing = $derived(timetableScreen.state.isEditing);
	const isDragging = $derived(timetableScreen.interaction.isDragging);
	const isDragOverDeleteZone = $derived(Boolean(timetableScreen.interaction.drag?.overDeleteZone));
	const hasTimetable = $derived(Boolean(timetableScreen.state.currentTimetable));

	let layoutOptionsSheet = $state(false);
	let LayoutOptionsSheet =
		$state.raw<typeof import('./timetable/LayoutOptionsSheet.svelte').default>();
	let extendedIconMap = $state.raw<ShellIconMap | null>(null);
	const iconMap = $derived<ShellIconMap>(extendedIconMap ?? CORE_TAB_ICON_MAP);

	$effect(() => {
		if (!isEditing) layoutOptionsSheet = false;
	});

	function getTabIconRef(tab: BottomTabSlotContribution, active: boolean) {
		const engine = getAppEngine();
		const iconThemeId = controller.activeIconThemeId;
		const iconTheme =
			iconThemeId !== HOST_DEFAULT_ICON_THEME_ID
				? engine.iconThemes.getIconTheme(iconThemeId)
				: undefined;
		const iconOverride = iconTheme?.bottomTabIcons?.[tab.id];

		return active
			? (iconOverride?.iconFill ?? iconOverride?.icon ?? tab.iconFill ?? tab.icon)
			: (iconOverride?.icon ?? tab.icon);
	}

	const needsExtendedIcons = $derived.by(() => {
		if (extendedIconMap) return false;
		for (const tab of displayedTabs) {
			for (const active of [false, true]) {
				const id = extractRegistryIconId(getTabIconRef(tab, active));
				if (id && !Object.hasOwn(CORE_TAB_ICON_MAP, id)) return true;
			}
		}
		return false;
	});

	$effect(() => {
		if (!needsExtendedIcons || extendedIconMap) return;
		void import('#lib/boot/mine-icons.ts').then((module) => {
			extendedIconMap = module.SHELL_ICON_MAP;
		});
	});

	async function openLayout() {
		haptic.light();
		try {
			LayoutOptionsSheet ??= (await import('./timetable/LayoutOptionsSheet.svelte')).default;
		} catch {
			snackbarKey('common.loadFailed');
			return;
		}
		if (isEditing) layoutOptionsSheet = true;
	}

	function resolveTabIcon(tab: BottomTabSlotContribution, active: boolean) {
		return resolveShellIconFromMap(getTabIconRef(tab, active), iconMap);
	}

	function handleTabClick(event: MouseEvent, tab: BottomTabSlotContribution) {
		haptic.medium();
		if (timetableScreen.state.isEditing && tab.hostPanel !== 'timetable') {
			timetableScreen.setEditing(false);
		}
		if (tab.onClick) {
			const ctx = controller.getPluginContextForSlot('shell.bottom-bar.tab', tab.id);
			void tab.onClick(event, ctx);
			return;
		}
		if (tab.hostPanel === 'timetable' && activeTabId === tab.id) {
			timetableScreen.jumpToCurrentWeek();
			return;
		}
		if (activeTabId === tab.id) {
			trackEvent('shell_tab_scroll_top', { tabId: tab.id });
			shellTab.scrollToTop(tab.id);
			return;
		}
		shellTab.setActiveTab(tab.id);
	}
</script>

<div class="tab-bar-content flex h-full w-full flex-col justify-center">
	{#if isEditing}
		<TimetableEditBar
			{isDragging}
			{isDragOverDeleteZone}
			{hasTimetable}
			{compactLandscape}
			onEdit={() => {
				haptic.light();
				goto(resolve('timetable/details'));
			}}
			onAdd={() => {
				haptic.light();
				trackEvent('course_editor_open', { trigger: 'bottom_bar' });
				goto(resolve('timetable/course-editor'));
			}}
			onLayout={() => void openLayout()}
		/>
	{:else}
		<nav aria-label={hostT('ui.nav.main')} class="flex items-center">
			{#each displayedTabs as tab (tab.id)}
				{const active = $derived(activeTabId === tab.id)}
				{const icon = $derived(resolveTabIcon(tab, active))}
				{const label = $derived(resolveLocalizedText(tab.label, '', controller.locale))}
				<button
					type="button"
					role="tab"
					aria-selected={active}
					aria-label={label}
					class="ui-navigation-tab flex min-h-0 cursor-pointer flex-col items-center justify-center border-0 bg-transparent py-0.5 text-on-surface-variant transition-colors outline-none hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid sm:py-1"
					onclick={(e) => handleTabClick(e, tab)}
				>
					<span
						aria-hidden="true"
						class="ui-navigation-icon tab-icon-shell rounded-circular flex items-center justify-center transition-colors {active
							? 'shell-bottom-tab-active'
							: ''}"
					>
						{#if icon?.kind === 'component'}
							{const Icon = $derived(icon.component)}
							<Icon class={shellIconSizeClass()} />
						{:else if icon?.kind === 'svg'}
							<ShellSvgIcon
								markup={icon.markup}
								rotation={icon.rotation}
								opacity={icon.opacity}
								class={shellIconSizeClass(icon.size)}
							/>
						{:else if icon?.kind === 'url'}
							<img src={icon.url} alt="" class="object-contain {shellIconSizeClass(icon.size)}" />
						{/if}
					</span>
					<span
						class="ui-navigation-label tab-label text-label-small leading-tight {active
							? 'text-on-surface'
							: 'text-on-surface-variant'}"
					>
						{label}
					</span>
				</button>
			{/each}
		</nav>
	{/if}
</div>

{#if LayoutOptionsSheet}
	<LayoutOptionsSheet bind:open={layoutOptionsSheet} />
{/if}

<style>
	.tab-icon-shell {
		width: 3rem;
		height: 1.75rem;
	}

	button:active .tab-icon-shell {
		box-shadow: inset 0 0 0 100px color-mix(in srgb, var(--color-on-surface) 10%, transparent);
	}

	@media (min-width: 640px) {
		.tab-icon-shell {
			width: 3.5rem;
			height: 2rem;
		}
	}

	@media (orientation: landscape) and (max-height: 500px) {
		.tab-icon-shell {
			width: 2.25rem;
			height: 2.25rem;
		}
	}
</style>
