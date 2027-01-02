import { resolveDefaultLaunchTab, resolveHostPanelTab } from '@chronos/core';
import type { ReactiveChronosController } from '@chronos/ui-kit';
import { SvelteSet } from 'svelte/reactivity';
import { getNavigableTabs } from './resolve-navigation-tab';

export function createShellTabController(controller: ReactiveChronosController) {
	let activeTabId = $state('');
	const mountedTabIds = new SvelteSet<string>();
	let initialized = false;
	let defaultLaunchPending = false;
	let scrollTopRequest = $state<{ id: string; token: number } | null>(null);

	function mountTab(id: string): void {
		if (!id) return;
		mountedTabIds.add(id);
	}

	function activateTab(id: string): void {
		activeTabId = id;
		mountTab(id);
	}

	function selectLaunchTab() {
		const tabs = getNavigableTabs(controller);
		const defaultTab = resolveDefaultLaunchTab(tabs);
		// A deferred default can take over the fallback until the user chooses a tab.
		if (
			initialized &&
			!(defaultLaunchPending && defaultTab) &&
			tabs.some((tab) => tab.id === activeTabId)
		)
			return;
		activateTab(defaultTab?.id ?? resolveHostPanelTab(tabs, 'timetable')?.id ?? tabs[0]?.id ?? '');
		defaultLaunchPending = !defaultTab;
	}

	function setActiveTab(id: string): void {
		activateTab(id);
		defaultLaunchPending = false;
	}

	function scrollToTop(id: string): void {
		scrollTopRequest = { id, token: (scrollTopRequest?.token ?? 0) + 1 };
	}

	return {
		get activeTabId() {
			return activeTabId;
		},
		get mountedTabIds() {
			return mountedTabIds;
		},
		get scrollTopRequest() {
			return scrollTopRequest;
		},
		init() {
			if (initialized) return;
			selectLaunchTab();
			initialized = true;
		},
		reconcileActiveTab() {
			if (initialized) selectLaunchTab();
		},
		setActiveTab,
		scrollToTop,
		warmup: mountTab
	};
}

export type ShellTabController = ReturnType<typeof createShellTabController>;

export function scheduleIdle(callback: () => void): () => void {
	if (typeof requestIdleCallback === 'function') {
		const id = requestIdleCallback(callback, { timeout: 1000 });
		return () => cancelIdleCallback(id);
	}
	const id = setTimeout(callback, 0);
	return () => clearTimeout(id);
}
