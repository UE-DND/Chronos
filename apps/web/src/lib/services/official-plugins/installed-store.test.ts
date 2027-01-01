import { describe, expect, it, vi, beforeEach, afterEach } from 'vite-plus/test';
import { ChronosEngine } from '@chronos/core';
import { createMockEnv } from '@chronos/core/test-utils';
import {
	emptyInstallationState,
	OfficialPluginInstalledStore,
	parseInstallationState
} from './installed-store';
import { createTestInstalledStore } from '../../../test-mocks/plugin-installation-repository';

describe('OfficialPluginInstalledStore', () => {
	let engine: ChronosEngine;
	let store: OfficialPluginInstalledStore;

	beforeEach(async () => {
		const mock = createMockEnv();
		engine = new ChronosEngine({ env: mock.env, onNotification: vi.fn() });
		await engine.init();
		store = createTestInstalledStore(engine);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it.each(['notification failure', 'dispose during commit'])(
		'preserves a successful installation after %s',
		async (scenario) => {
			const gate = Promise.withResolvers<void>();
			let persisted = emptyInstallationState();
			let closed = false;
			const postMessage = vi.fn(() => {
				throw new DOMException(
					closed ? 'Channel closed' : 'Notification failed',
					'InvalidStateError'
				);
			});
			vi.stubGlobal('window', {});
			vi.stubGlobal(
				'BroadcastChannel',
				class {
					postMessage = postMessage;
					close() {
						closed = true;
					}
				}
			);
			vi.spyOn(console, 'error').mockImplementation(() => {});
			const installing = new OfficialPluginInstalledStore({
				read: async () => structuredClone(persisted),
				transaction: async (change) => {
					await gate.promise;
					const state = structuredClone(persisted);
					change(state);
					persisted = state;
					return state;
				}
			});
			const listener = vi.fn();
			installing.onChanged(listener);
			const pending = installing.upsert({
				manifest: { id: 'theme' } as never,
				origin: { kind: 'user' },
				installedAt: 1,
				wallpaperAssetId: 'new-wallpaper'
			});
			if (scenario === 'dispose during commit') installing.dispose();
			gate.resolve();
			await expect(pending).resolves.toBeUndefined();
			expect(persisted.records[0]?.wallpaperAssetId).toBe('new-wallpaper');
			expect(installing.find('theme')?.wallpaperAssetId).toBe('new-wallpaper');
			expect(listener).toHaveBeenCalledTimes(scenario === 'notification failure' ? 1 : 0);
			installing.dispose();
		}
	);

	it('uses a read-only same-build snapshot and retains another window’s preparation', async () => {
		const host = {
			version: '1',
			buildId: 'current',
			sourceCommit: 'commit',
			profileId: 'default',
			deploymentId: 'pages',
			target: 'pages' as const
		};
		const current = {
			...emptyInstallationState(),
			generation: host.buildId,
			prepared: {
				target: { ...host, buildId: 'next' },
				revision: 0,
				records: [],
				token: 'owned',
				until: Date.now() + 10000
			}
		};
		const restarted = new OfficialPluginInstalledStore(
			{
				read: async () => structuredClone(current),
				transaction: async () => {
					throw new Error('read-only startup attempted a write');
				}
			},
			{ broadcast: false }
		);
		await restarted.startHost(host, host.buildId);
		expect(restarted.isFrozen).toBe(true);
		expect(restarted.prepared?.token).toBe('owned');
		expect(restarted.hostChanged).toBe(false);
	});

	it('waits for the new generation if a broadcast supersedes a pending read', async () => {
		let broadcast!: () => void;
		vi.stubGlobal('window', {});
		vi.stubGlobal(
			'BroadcastChannel',
			class {
				set onmessage(handler: () => void) {
					broadcast = handler;
				}
				close() {}
			}
		);
		const oldRead = Promise.withResolvers<ReturnType<typeof emptyInstallationState>>();
		const nextRead = Promise.withResolvers<ReturnType<typeof emptyInstallationState>>();
		const reads = [oldRead, nextRead];
		const restarting = new OfficialPluginInstalledStore({
			read: () => reads.shift()!.promise,
			transaction: async () => {
				throw new Error('unexpected takeover');
			}
		});
		const start = restarting.startHost(
			{
				version: '1',
				buildId: 'current',
				sourceCommit: 'commit',
				profileId: 'default',
				deploymentId: 'pages',
				target: 'pages'
			},
			'current'
		);
		broadcast();
		oldRead.resolve({ ...emptyInstallationState(), generation: 'current' });
		await Promise.resolve();
		nextRead.resolve({ ...emptyInstallationState(), generation: 'new' });
		await expect(start).rejects.toThrow('Host generation changed');
		expect(restarting.hostGeneration).toBe('new');
		restarting.dispose();
	});

	it('rejects invalid development state without overwriting it', async () => {
		const invalid = [{ obsolete: true }];
		await engine.storage.setPluginData('core.official-plugins', 'installed_plugins', invalid);
		await expect(store.load()).rejects.toThrow('Invalid plugin installation state');
		expect(
			await engine.storage.getPluginData('core.official-plugins', 'installed_plugins')
		).toEqual(invalid);
	});
	it('rejects clearing host installation data without changing the saved collection', async () => {
		await store.upsert({
			manifest: { id: 'another-plugin' } as never,
			origin: { kind: 'user' },
			installedAt: 1
		});
		const before = structuredClone(await store.load());
		await expect(store.remove('core.official-plugins')).rejects.toThrow(
			'Cannot delete host plugin installation data'
		);
		expect(await store.load()).toEqual(before);
		expect(store.getRemoved()).toEqual([]);
	});
	it('rejects obsolete enable state without migrating development data', () => {
		expect(() =>
			parseInstallationState({
				records: [
					{ manifest: { id: 'old' }, origin: { kind: 'user' }, enabled: false, installedAt: 1 }
				],
				removed: [],
				seeded: true,
				revision: 0,
				generation: ''
			})
		).toThrow('reset development data manually');
	});
	it('notifies change listeners on persist', async () => {
		const listener = vi.fn();
		store.onChanged(listener);
		await store.load();
		await store.upsert({
			manifest: {
				id: 'p1',
				name: { 'zh-CN': 'P' },
				version: '1',
				description: { 'zh-CN': 'P' },
				author: 'Chronos',
				type: 'tool',
				bundleFormat: 'esm',
				bundleUrl: '/b.js',
				sha256: 'abc'
			},
			origin: { kind: 'user' as const },
			installedAt: 1
		});
		expect(listener).toHaveBeenCalled();
	});

	it('persists explicit removal and clears it only after reinstall succeeds', async () => {
		await store.load();
		await store.remove('removed');
		const removalRevision = store.revision;
		const restarted = createTestInstalledStore(engine);
		await restarted.load();
		expect(restarted.getRemoved()).toEqual(['removed']);
		expect(restarted.getCache()).toEqual([]);
		expect(restarted.getPluginRevision('removed')).toBe(removalRevision);
		await restarted.upsert({
			manifest: { id: 'removed' } as never,
			origin: { kind: 'user' },
			installedAt: 1
		});
		await store.load();
		expect(store.getRemoved()).toEqual([]);
		expect(store.getCache()).toHaveLength(1);
		expect(store.getPluginRevision('removed')).toBeGreaterThan(removalRevision);
	});
	it.each(['plugin', '__proto__', 'constructor'])(
		'rejects a late first install after an install/uninstall cycle for %s',
		async (id) => {
			await store.remove('unrelated');
			const previousRevision = store.getPluginRevision(id);
			expect(previousRevision).toBe(-1);
			const other = createTestInstalledStore(engine);
			const record = {
				manifest: { id } as never,
				origin: { kind: 'user' as const },
				installedAt: 1
			};
			await other.upsert(record);
			await other.remove(id);

			await expect(store.upsert(record, previousRevision)).rejects.toThrow('Plugin changed');
			await store.load();
			const removalRevision = store.getPluginRevision(id);
			expect(removalRevision).toBeGreaterThan(0);
			await other.remove('unrelated');
			await store.upsert(record, removalRevision);
			expect(store.has(id)).toBe(true);
			expect(store.getPluginRevision(id)).toBeGreaterThan(removalRevision);
		}
	);
	it('merges independent windows and rejects a late download after uninstall', async () => {
		const other = createTestInstalledStore(engine);
		await Promise.all([store.load(), other.load()]);
		const record = (id: string) => ({
			manifest: { id } as never,
			origin: { kind: 'user' as const },
			installedAt: 1
		});
		await Promise.all([store.upsert(record('a')), other.upsert(record('b'))]);
		await store.load();
		expect(
			store
				.getCache()
				.map((record) => record.manifest.id)
				.sort()
		).toEqual(['a', 'b']);
		const revision = store.find('a')!.revision;
		await other.remove('a');
		await expect(store.upsert(record('a'), revision)).rejects.toThrow('Plugin changed');
		await store.load();
		expect(store.has('a')).toBe(false);
	});
	it('rejects the previous installation revision after uninstall and reinstall', async () => {
		const record = {
			manifest: { id: 'plugin' } as never,
			origin: { kind: 'user' as const },
			installedAt: 1
		};
		await store.upsert(record);
		const previousRevision = store.find('plugin')!.revision;
		await store.remove('plugin');
		await store.upsert({ ...record, code: 'replacement' });

		await expect(store.upsert({ ...record, code: 'stale' }, previousRevision)).rejects.toThrow(
			'Plugin changed'
		);
		await store.load();
		expect(store.find('plugin')?.code).toBe('replacement');
		expect(store.find('plugin')?.revision).toBeGreaterThan(previousRevision!);
	});

	it('freezes writes only for a complete snapshot and prevents old host writes after takeover', async () => {
		const host = {
			version: '1.0.2',
			buildId: 'a'.repeat(64),
			sourceCommit: 'b'.repeat(40),
			profileId: 'chronos-default',
			deploymentId: 'pages',
			target: 'pages' as const
		};
		await store.startHost(host);
		await store.upsert({
			manifest: { id: 'a' } as never,
			origin: { kind: 'user' },
			installedAt: 1
		});
		const other = createTestInstalledStore(engine);
		await other.startHost(host);
		await other.upsert(other.find('a')!);
		const target = { ...host, buildId: 'c'.repeat(64) };
		await expect(
			store.prepare({
				target,
				revision: store.revision,
				records: [],
				token: 'stale',
				until: Date.now() + 10000
			})
		).rejects.toThrow('Installed plugins changed');
		await store.load();
		await store.prepare({
			target,
			revision: store.revision,
			records: [],
			token: 'ready',
			until: Date.now() + 10000
		});
		await expect(other.remove('a')).rejects.toThrow('Application update in progress');
		const updated = createTestInstalledStore(engine);
		await updated.startHost(target);
		await expect(store.startHost(host, host.buildId)).rejects.toThrow('Host generation changed');
		await other.startHost(target, host.buildId);
		expect(other.prepared).toBeUndefined();
		await expect(store.remove('a')).rejects.toThrow('Application update in progress');
		expect(updated.find('a')).toBeDefined();
	});
	it('holds a native preparation across time and process recreation, adopts once, and protects token ownership', async () => {
		const host = {
			version: '1.2.2',
			buildId: 'old',
			sourceCommit: 'commit',
			profileId: 'chronos-default',
			deploymentId: 'mobile',
			target: 'mobile' as const
		};
		await store.startHost(host);
		await store.upsert({
			manifest: { id: 'optional', version: '1.2.2' } as never,
			code: 'old',
			origin: { kind: 'user' },
			installedAt: 1
		});
		await store.remove('removed-before-update');
		const removalRevision = store.getPluginRevision('removed-before-update');
		const previousRevision = store.find('optional')!.revision;
		const target = { ...host, version: '1.2.3', buildId: 'next' };
		await store.prepare({
			target,
			revision: store.revision,
			records: [
				{
					...store.find('optional')!,
					manifest: { id: 'optional', version: '1.2.3' } as never,
					code: 'new'
				}
			],
			token: 'owner',
			until: null
		});
		const later = createTestInstalledStore(engine);
		await later.startHost(host);
		vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 7 * 86400000);
		expect(later.isFrozen).toBe(true);
		await expect(later.remove('optional')).rejects.toThrow('Application update in progress');
		await later.cancelPreparation('someone-else');
		expect(later.prepared?.token).toBe('owner');
		await later.startHost(target);
		expect(later.find('optional')?.code).toBe('new');
		expect(later.getPluginRevision('removed-before-update')).toBe(removalRevision);
		expect(later.has('removed-before-update')).toBe(false);
		expect(later.find('optional')?.revision).toBeGreaterThan(previousRevision!);
		expect(later.prepared).toBeUndefined();
		const revision = later.revision;
		await later.startHost(target);
		expect(later.revision).toBe(revision);
		await later.remove('optional');
		expect(later.has('optional')).toBe(false);
	});
});

describe('installation state validation', () => {
	const record = (id: string) => ({ manifest: { id }, origin: { kind: 'user' } });
	const prepared = () => ({
		target: { buildId: 'next', target: 'mobile' },
		records: [{ manifest: { id: 'prepared' } }],
		revision: -1,
		token: '',
		until: null
	});

	it('keeps prepared-record validation distinct from installed-record validation', () => {
		const state = {
			...emptyInstallationState(),
			records: [record('installed')],
			prepared: prepared()
		};
		expect(parseInstallationState(state)).toBe(state);
	});

	it.each([
		{ records: [record('duplicate'), record('duplicate')] },
		{ records: [{ manifest: { id: 'missing-origin' } }] },
		{ records: [{ ...record('profile'), origin: { kind: 'profile', profileId: 1 } }] },
		{ records: [null] },
		{ removed: [1] },
		{ removalRevisions: null },
		{ removalRevisions: [] },
		{ removalRevisions: { plugin: -1 } },
		{ removalRevisions: { plugin: 1 }, revision: 0 },
		{ removalRevisions: { plugin: 0.5 }, revision: 1 },
		{ revision: -1 },
		{ prepared: { ...prepared(), records: [{ manifest: { id: 'obsolete' }, enabled: false }] } },
		{ prepared: { ...prepared(), records: [null] } },
		{ prepared: { ...prepared(), target: { buildId: 'web', target: 'pages' } } },
		{ prepared: { ...prepared(), until: Infinity } },
		{ prepared: { ...prepared(), target: undefined } }
	])('rejects invalid state: %j', (patch) => {
		expect(() => parseInstallationState({ ...emptyInstallationState(), ...patch })).toThrow(
			'Invalid plugin installation state; reset development data manually'
		);
	});
});
