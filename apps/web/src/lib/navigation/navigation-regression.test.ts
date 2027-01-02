import { createHistoryOverlaySync } from '@chronos/ui-kit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
	canSystemBack,
	configureNavigationCoordinator,
	dispatchSystemBack,
	navigateBack,
	navigateForward,
	onBeforeNavigate,
	syncNavigationPage,
	openOverlayHistory,
	registerPageBackFallback,
	stageShellTabDeparture,
	getPendingTraversal
} from './nav-coordinator';
import { getNavigationSnapshot, getTopFrame, initNavStack, type RouteFrame } from './nav-stack';

/** Router-owned wrapping is deliberately opaque to the coordinator. */
function browserAdapter(initial = '/') {
	type Entry = {
		url: URL;
		wrapper: { routerIndex: number; navigationGroup: number; pageState: App.PageState };
	};
	const entries: Entry[] = [
		{
			url: new URL(initial, 'https://app'),
			wrapper: { routerIndex: 41, navigationGroup: 0, pageState: {} }
		}
	];
	let position = 0;
	let backIntercepted = false;
	let renderedHref = initial;
	let pendingDelta: number | undefined;
	let fail = false;
	const getPage = () => ({
		url: entries[position].url,
		state: entries[position].wrapper.pageState
	});
	const replaceState = (_url: string, state: App.PageState) => {
		entries[position].wrapper.pageState = state;
	};
	const pushState = (_url: string, state: App.PageState) => {
		entries.splice(position + 1);
		entries.push({
			url: getPage().url,
			wrapper: {
				routerIndex: 42 + position,
				navigationGroup: entries[position].wrapper.navigationGroup,
				pageState: state
			}
		});
		position++;
	};
	const setActiveTab = vi.fn();
	const traversals: Array<{ from: string; delta: number }> = [];
	const goto = vi.fn(async (url: string, opts?: { replace?: boolean }) => {
		const to = new URL(url, 'https://app');
		const traversal = getPendingTraversal();
		if (traversal) traversals.push(traversal);
		onBeforeNavigate({
			from: { url: getPage().url },
			to: { url: to },
			type: 'goto',
			willUnload: false
		} as never);
		if (fail) throw new Error('canceled');
		const entry = {
			url: to,
			wrapper: {
				routerIndex: 43 + position,
				navigationGroup: entries[position].wrapper.navigationGroup + (opts?.replace ? 0 : 1),
				pageState: {}
			}
		};
		if (opts?.replace) entries[position] = entry;
		else {
			entries.splice(position + 1);
			entries.push(entry);
			position++;
		}
		renderedHref = to.pathname + to.search + to.hash;
		syncNavigationPage(true);
		syncNavigationPage();
	});
	const historyGo = vi.fn((delta: number) => {
		pendingDelta = delta;
	});
	configureNavigationCoordinator({
		getPage,
		pushState,
		replaceState,
		goto,
		historyGo,
		updateBackState: (enabled) => {
			backIntercepted = enabled;
		},
		setActiveTab
	});
	initNavStack(initial, initial !== '/');
	syncNavigationPage(true);
	function traverse(delta: number) {
		const from = getPage().url;
		const previousGroup = entries[position].wrapper.navigationGroup;
		position += delta;
		const full = previousGroup !== entries[position].wrapper.navigationGroup;
		if (full)
			onBeforeNavigate({
				from: { url: from },
				to: { url: getPage().url },
				type: 'popstate',
				delta,
				willUnload: false
			} as never);
		if (full) {
			renderedHref = getPage().url.pathname + getPage().url.search + getPage().url.hash;
			syncNavigationPage();
			syncNavigationPage(true);
		} else syncNavigationPage();
	}
	return {
		entries,
		traversals,
		get backIntercepted() {
			return backIntercepted;
		},
		get renderedHref() {
			return renderedHref;
		},
		goto,
		historyGo,
		setActiveTab,
		getPage,
		replaceState,
		traverse,
		get position() {
			return position;
		},
		set fail(value: boolean) {
			fail = value;
		},
		complete() {
			const delta = pendingDelta;
			pendingDelta = undefined;
			if (delta !== undefined) traverse(delta);
		}
	};
}
describe('navigation and overlay browser contract', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});
	afterEach(() => {
		vi.useRealTimers();
	});
	it('UI back traverses once, preserves forward entries and never pushes', async () => {
		const browser = browserAdapter();
		await navigateForward('/about');
		navigateBack();
		navigateBack();
		expect(browser.historyGo.mock.calls).toEqual([[-1]]);
		expect(browser.entries).toHaveLength(2);
		browser.complete();
		expect(getTopFrame()?.href).toBe('/');
		browser.traverse(1);
		expect(getTopFrame()?.href).toBe('/about');
		expect(browser.goto).toHaveBeenCalledTimes(1);
		expect(getNavigationSnapshot().records).toHaveLength(2);
	});

	it('canceled browser back releases its request without changing the logical position', async () => {
		const browser = browserAdapter();
		await navigateForward('/about');
		const before = getNavigationSnapshot();
		navigateBack();
		let reject!: (error: Error) => void;
		const complete = new Promise<void>((_resolve, fail) => {
			reject = fail;
		});
		onBeforeNavigate({
			from: { url: browser.getPage().url },
			to: { url: new URL('https://app/') },
			type: 'popstate',
			delta: -1,
			complete,
			willUnload: false
		} as never);
		reject(new Error('canceled'));
		await Promise.resolve();
		expect(getNavigationSnapshot()).toEqual(before);
		navigateBack();
		expect(browser.historyGo).toHaveBeenCalledTimes(2);
		browser.complete();
		expect(getTopFrame()?.href).toBe('/');
	});
	it('preserves the initial share fragment when writing the navigation marker', () => {
		const page = { url: new URL('https://app/s?source=share#1.payload'), state: {} };
		const replaceState = vi.fn((url: string) => {
			page.url = new URL(url, page.url);
		});
		configureNavigationCoordinator({
			goto: vi.fn(),
			historyGo: vi.fn(),
			pushState: vi.fn(),
			replaceState,
			setActiveTab: vi.fn(),
			getPage: () => page
		});
		syncNavigationPage(true);
		expect(page.url.hash).toBe('#1.payload');
		expect(page.url.search).toBe('?source=share');
	});

	it('does not use router history APIs before the completed initialization callback', () => {
		const replaceState = vi.fn();
		configureNavigationCoordinator({
			goto: vi.fn(),
			historyGo: vi.fn(),
			pushState: vi.fn(),
			replaceState,
			setActiveTab: vi.fn(),
			getPage: () => ({ url: new URL('https://app/'), state: {} })
		});
		syncNavigationPage();
		expect(replaceState).not.toHaveBeenCalled();
		syncNavigationPage(true);
		expect(replaceState).toHaveBeenCalledOnce();
	});

	it('defers an initially open overlay until router initialization and cancels an unmounted one', async () => {
		let state: App.PageState = {};
		const writes: App.PageState[] = [];
		configureNavigationCoordinator({
			goto: vi.fn(),
			historyGo: vi.fn(),
			setActiveTab: vi.fn(),
			getPage: () => ({ url: new URL('https://app/'), state }),
			replaceState: (_url, next) => {
				state = next;
			},
			pushState: (_url, next) => {
				state = next;
				writes.push(next);
			}
		});
		const dismiss = vi.fn();
		openOverlayHistory('initial', dismiss);
		const removed = openOverlayHistory('unmounted', vi.fn());
		removed.dispose();
		expect(writes).toHaveLength(0);
		syncNavigationPage(true);
		await Promise.resolve();
		expect(writes).toHaveLength(1);
		expect(getTopFrame()).toMatchObject({ kind: 'overlay', overlayId: 'initial' });
		expect(dismiss).not.toHaveBeenCalled();
	});
	it('does not commit canceled or failed navigations', async () => {
		const browser = browserAdapter();
		const before = getNavigationSnapshot();
		onBeforeNavigate({
			to: { url: new URL('https://app/about') },
			type: 'goto',
			willUnload: false
		} as never);
		expect(getNavigationSnapshot()).toEqual(before);
		browser.fail = true;
		await expect(navigateForward('/about')).rejects.toThrow('canceled');
		expect(getNavigationSnapshot()).toEqual(before);
	});
	it('keeps repeated URLs and complete query/hash during multi-step traversal', async () => {
		const browser = browserAdapter();
		await navigateForward('/about?a=1#one');
		await navigateForward('/about?a=2#two');
		await navigateForward('/about?a=1#one');
		const ids = getNavigationSnapshot().records.map((frame) => frame.id);
		expect(new Set(ids).size).toBe(4);
		browser.traverse(-2);
		expect(getTopFrame()?.href).toBe('/about?a=1#one');
		browser.traverse(2);
		expect(getNavigationSnapshot().cursor).toBe(3);
	});
	it('deep link replacement retains entry and fallback replaces only after success', async () => {
		const browser = browserAdapter('/s?payload=hello');
		await navigateForward('/transfer/import/confirm', { replace: true });
		expect(getTopFrame()).toMatchObject({ entry: 'deeplink' });
		navigateBack();
		await Promise.resolve();
		expect(browser.entries).toHaveLength(1);
		expect(browser.getPage().url.pathname).toBe('/');
		expect(browser.historyGo).not.toHaveBeenCalled();
	});
	it('does not carry a pending shell fallback into a newly configured coordinator', async () => {
		browserAdapter('/about');
		registerPageBackFallback({ kind: 'shell', tab: 'mine' });
		navigateBack();

		const nextBrowser = browserAdapter('/');
		await navigateForward('/?fresh');
		expect(nextBrowser.setActiveTab).not.toHaveBeenCalled();
		expect(getTopFrame()).not.toHaveProperty('shellTab');
	});
	it('old page cleanup cannot clear new page fallback', async () => {
		const browser = browserAdapter('/about');
		const remove = registerPageBackFallback({ kind: 'route', href: '/settings' });
		registerPageBackFallback({ kind: 'route', href: '/timetable' });
		remove();
		navigateBack();
		await Promise.resolve();
		expect(browser.getPage().url.pathname).toBe('/timetable');
	});
	it('restores the source shell tab', async () => {
		const browser = browserAdapter();
		stageShellTabDeparture('plugin.today');
		await navigateForward('/about');
		navigateBack();
		browser.complete();
		expect(browser.setActiveTab).toHaveBeenLastCalledWith('plugin.today');
	});
	it('does not restore a stale shell tab when dismissing an overlay on the same route', async () => {
		const browser = browserAdapter();
		stageShellTabDeparture('mine');
		await navigateForward('/about');
		navigateBack();
		browser.complete();
		expect(browser.setActiveTab).toHaveBeenLastCalledWith('mine');

		// The user selects the timetable tab without navigating to another route.
		browser.setActiveTab.mockClear();
		const sheet = openOverlayHistory('sheet', vi.fn());
		sheet.close();
		browser.complete();

		expect(browser.setActiveTab).not.toHaveBeenCalled();
	});
	it('nested overlays dismiss only the traversed instance and duplicate sync is harmless', () => {
		const browser = browserAdapter();
		const outer = vi.fn();
		const inner = vi.fn();
		openOverlayHistory('same-id', outer);
		openOverlayHistory('same-id', inner);
		browser.traverse(-1);
		syncNavigationPage();
		expect(inner).toHaveBeenCalledOnce();
		expect(outer).not.toHaveBeenCalled();
		browser.traverse(-1);
		expect(outer).toHaveBeenCalledOnce();
		expect(browser.historyGo).not.toHaveBeenCalled();
	});
	it('program close and dispose are idempotent; forward skips closed overlays', () => {
		const browser = browserAdapter();
		const dismiss = vi.fn();
		const handle = openOverlayHistory('sheet', dismiss);
		handle.close();
		handle.close();
		handle.dispose();
		expect(browser.historyGo.mock.calls).toEqual([[-1]]);
		browser.complete();
		browser.traverse(1);
		expect(browser.historyGo).toHaveBeenLastCalledWith(-1);
		browser.complete();
		expect(browser.position).toBe(0);
		expect(dismiss).toHaveBeenCalledOnce();
	});
	it('parent disposal invalidates children and consumes the entire nested history', () => {
		const browser = browserAdapter();
		const outer = vi.fn();
		const inner = vi.fn();
		const port = { openOverlay: openOverlayHistory };
		const parent = createHistoryOverlaySync({ overlayId: 'parent', setOpen: outer, port });
		const child = createHistoryOverlaySync({ overlayId: 'child', setOpen: inner, port, parent });
		parent.syncOpenState(true);
		child.syncOpenState(true);
		parent.dispose();
		expect(browser.historyGo).toHaveBeenLastCalledWith(-2);
		browser.complete();
		expect(outer).toHaveBeenCalledOnce();
		expect(inner).toHaveBeenCalledOnce();
		expect(browser.position).toBe(0);
	});

	it('disposing a non-parent overlay leaves an independent top instance open', () => {
		const browser = browserAdapter();
		const first = vi.fn();
		const second = vi.fn();
		const handle = openOverlayHistory('first', first);
		openOverlayHistory('second', second);
		handle.dispose();
		expect(first).toHaveBeenCalledOnce();
		expect(second).not.toHaveBeenCalled();
		expect(browser.historyGo).not.toHaveBeenCalled();
		navigateBack();
		browser.complete();
		expect(second).toHaveBeenCalledOnce();
		expect(browser.position).toBe(0);
	});
	it('an overlay route replaces the overlay, without inheriting its underlying deep-link entry', async () => {
		const browser = browserAdapter('/about');
		openOverlayHistory('sheet', vi.fn());
		await navigateForward('/about/install');
		expect(getTopFrame()).toMatchObject({ entry: 'normal' });
		navigateBack();
		expect(browser.historyGo).toHaveBeenLastCalledWith(-1);
		browser.complete();
		expect(getTopFrame()?.href).toBe('/about');
		expect(browser.renderedHref).toBe('/about');
		expect(browser.traversals.at(-1)).toEqual({ from: '/about/install', delta: -1 });
	});
	it('overlay route navigation replaces its entry and forward skips earlier tombstones', async () => {
		const browser = browserAdapter();
		const dismiss = vi.fn();
		openOverlayHistory('parent', dismiss);
		openOverlayHistory('child', vi.fn());
		await navigateForward('/about');
		expect(browser.entries).toHaveLength(3);
		expect(dismiss).toHaveBeenCalledOnce();
		navigateBack();
		expect(browser.historyGo).toHaveBeenLastCalledWith(-2);
		browser.complete();
		browser.traverse(1);
		expect(browser.historyGo).toHaveBeenLastCalledWith(1);
		browser.complete();
		expect(getTopFrame()?.href).toBe('/about');
		expect(browser.renderedHref).toBe('/about');
	});
	it('public state survives shallow writes without copying the router wrapper', () => {
		const browser = browserAdapter();
		browser.replaceState('', { ...browser.getPage().state, other: 'preserved' } as App.PageState);
		openOverlayHistory('sheet', vi.fn());
		expect(browser.getPage().state).toHaveProperty('other', 'preserved');
		expect(browser.getPage().state).not.toHaveProperty('routerIndex');
	});

	describe('dispatchSystemBack', () => {
		it('returns exit when on root shell without overlays', () => {
			browserAdapter('/');
			expect(canSystemBack()).toBe(false);
			expect(dispatchSystemBack()).toBe('exit');
		});

		it('consumes back and dismisses top overlay when present', () => {
			const browser = browserAdapter('/');
			const dismiss = vi.fn();
			openOverlayHistory('bottom-sheet', dismiss);
			expect(getTopFrame()?.kind).toBe('overlay');

			expect(canSystemBack()).toBe(true);
			expect(dispatchSystemBack()).toBe('consumed');
			browser.complete();
			expect(dismiss).toHaveBeenCalled();
		});

		it('hands back to the system when traversal completes after the page effect', async () => {
			const browser = browserAdapter('/');
			await navigateForward('/about');
			expect(browser.renderedHref).toBe('/about');

			expect(canSystemBack()).toBe(true);
			expect(dispatchSystemBack()).toBe('consumed');
			expect(browser.backIntercepted).toBe(true);
			browser.complete();
			expect(browser.renderedHref).toBe('/');
			expect(browser.backIntercepted).toBe(false);
		});

		it('consumes back across nested secondary routes and preserves canSystemBack', async () => {
			const browser = browserAdapter('/');
			await navigateForward('/about');
			expect(browser.renderedHref).toBe('/about');
			expect(canSystemBack()).toBe(true);

			await navigateForward('/about/terms');
			expect(browser.renderedHref).toBe('/about/terms');
			expect(canSystemBack()).toBe(true);

			// First back: secondary -> secondary (child to parent)
			expect(dispatchSystemBack()).toBe('consumed');
			expect(browser.historyGo).toHaveBeenCalledWith(-1);
		});

		it('consumes back and replaces to shell when on a deeplink secondary route', () => {
			const browser = browserAdapter('/about');
			expect((getTopFrame() as RouteFrame | undefined)?.entry).toBe('deeplink');

			expect(canSystemBack()).toBe(true);
			expect(dispatchSystemBack()).toBe('consumed');
			expect(browser.goto).toHaveBeenCalledWith('/', { replace: true });
		});

		it('consumes back while navigation is in flight', () => {
			browserAdapter('/');
			onBeforeNavigate({
				type: 'goto',
				willUnload: false,
				to: { url: new URL('https://app/about') }
			} as never);

			expect(canSystemBack()).toBe(true);
			expect(dispatchSystemBack()).toBe('consumed');
		});
	});

	describe('historyGo failure and timeout recovery', () => {
		it('recovers route back via fallback goto when historyGo throws', async () => {
			const browser = browserAdapter('/');
			await navigateForward('/about');
			registerPageBackFallback({ kind: 'route', href: '/settings' });
			browser.historyGo.mockImplementationOnce(() => {
				throw new Error('history.go unavailable');
			});

			navigateBack();
			await Promise.resolve();

			expect(browser.goto).toHaveBeenLastCalledWith('/settings', { replace: true });
			expect(browser.renderedHref).toBe('/settings');
			expect(getTopFrame()?.href).toBe('/settings');

			await navigateForward('/about/terms');
			expect(browser.renderedHref).toBe('/about/terms');
			expect(dispatchSystemBack()).toBe('consumed');
		});

		it('releases the lock after a silent traversal without navigating to a fallback', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			await navigateForward('/about');
			navigateBack();
			await navigateForward('/settings');
			expect(browser.renderedHref).toBe('/about');

			await vi.advanceTimersByTimeAsync(300);
			expect(browser.goto).toHaveBeenCalledTimes(1);
			await navigateForward('/settings');
			expect(browser.renderedHref).toBe('/settings');
		});

		it('ignores same-entry sync and lets a late history traversal move back only once', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			await navigateForward('/about');
			await navigateForward('/settings');
			navigateBack();
			syncNavigationPage();
			navigateBack();
			expect(browser.historyGo).toHaveBeenCalledTimes(1);

			await vi.advanceTimersByTimeAsync(300);
			expect(browser.renderedHref).toBe('/settings');
			browser.complete();
			expect(browser.goto).toHaveBeenCalledTimes(2);
			expect(browser.renderedHref).toBe('/about');
		});

		it.each(['throw', 'timeout'] as const)(
			'clears pending back lock without leaving current route when overlay historyGo hits %s',
			async (mode) => {
				vi.useFakeTimers();
				const browser = browserAdapter('/');
				await navigateForward('/about');
				const dismiss = vi.fn();
				const handle = openOverlayHistory('sheet', dismiss);
				if (mode === 'throw') {
					browser.historyGo.mockImplementationOnce(() => {
						throw new Error('history.go unavailable');
					});
				}

				handle.close();
				expect(dismiss).toHaveBeenCalledOnce();
				if (mode === 'timeout') {
					await vi.advanceTimersByTimeAsync(300);
				}

				expect(browser.goto).toHaveBeenCalledTimes(1);
				expect(browser.renderedHref).toBe('/about');

				await navigateForward('/about/install');
				expect(browser.renderedHref).toBe('/about/install');
				expect(dispatchSystemBack()).toBe('consumed');
				expect(browser.historyGo).toHaveBeenCalledTimes(2);
			}
		);

		it('cancels the timeout watchdog when navigation starts or sync completes in time', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			await navigateForward('/about');

			navigateBack();
			await vi.advanceTimersByTimeAsync(100);
			browser.complete();
			await vi.advanceTimersByTimeAsync(500);

			expect(browser.goto).toHaveBeenCalledTimes(1);
			expect(browser.renderedHref).toBe('/');
			expect(dispatchSystemBack()).toBe('exit');
		});

		it('cancels pending historyGo timers when reconfiguring the coordinator', async () => {
			vi.useFakeTimers();
			const first = browserAdapter('/');
			await navigateForward('/about');
			navigateBack();

			const second = browserAdapter('/');
			await vi.advanceTimersByTimeAsync(500);

			expect(first.goto).toHaveBeenCalledTimes(1);
			expect(second.goto).not.toHaveBeenCalled();
			expect(dispatchSystemBack()).toBe('exit');
		});

		it('releases correcting backPending state if tombstone correction historyGo never navigates', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			const handle = openOverlayHistory('sheet', vi.fn());
			handle.close();
			browser.complete();

			browser.historyGo.mockClear();
			browser.traverse(1);
			expect(browser.historyGo).toHaveBeenCalledWith(-1);

			await vi.advanceTimersByTimeAsync(300);
			await navigateForward('/about');
			expect(browser.renderedHref).toBe('/about');
		});

		it('allows system exit on root shell after closing an overlay whose historyGo failed', async () => {
			vi.useFakeTimers();
			browserAdapter('/');
			const handle = openOverlayHistory('sheet', vi.fn());
			handle.close();
			await vi.advanceTimersByTimeAsync(300);

			expect(canSystemBack()).toBe(false);
			expect(dispatchSystemBack()).toBe('exit');
		});

		it('navigates back from the underlying route when closing an overlay failed to pop history', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			await navigateForward('/about');
			const handle = openOverlayHistory('sheet', vi.fn());
			handle.close();
			await vi.advanceTimersByTimeAsync(300);

			expect(browser.renderedHref).toBe('/about');
			expect(dispatchSystemBack()).toBe('consumed');
			expect(browser.historyGo).toHaveBeenLastCalledWith(-2);
			browser.complete();
			expect(browser.renderedHref).toBe('/');
			expect(dispatchSystemBack()).toBe('exit');
		});

		it('falls back from the underlying route when post-overlay route historyGo also fails', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			await navigateForward('/about');
			const handle = openOverlayHistory('sheet', vi.fn());
			handle.close();
			await vi.advanceTimersByTimeAsync(300);

			browser.historyGo.mockImplementationOnce(() => {
				throw new Error('history.go unavailable');
			});
			expect(dispatchSystemBack()).toBe('consumed');
			expect(browser.historyGo).toHaveBeenLastCalledWith(-2);

			await Promise.resolve();
			expect(browser.goto).toHaveBeenLastCalledWith('/', { replace: true });
			expect(browser.renderedHref).toBe('/');
		});

		it('does not let a completed fallback goto clear a subsequently started navigateBack', async () => {
			vi.useFakeTimers();
			const browser = browserAdapter('/');
			await navigateForward('/about');
			registerPageBackFallback({ kind: 'route', href: '/settings' });
			browser.historyGo.mockImplementationOnce(() => {
				throw new Error('history.go unavailable');
			});
			navigateBack();

			// Before the microtask .finally() of runFallbackBack runs, navigateBack() starts a new back.
			navigateBack();
			await Promise.resolve();
			navigateBack();
			expect(browser.historyGo).toHaveBeenCalledTimes(2);
			expect(canSystemBack()).toBe(true);

			browser.complete();
			expect(browser.renderedHref).toBe('/');
			expect(dispatchSystemBack()).toBe('exit');
		});
	});
});
