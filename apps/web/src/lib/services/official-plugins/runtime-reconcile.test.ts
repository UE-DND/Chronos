import { describe, expect, it, vi } from 'vite-plus/test';
import type { ChronosEngine } from '@chronos/core';
import { OfficialPluginService } from './official-plugin-service';
import { OfficialPluginInstalledStore } from './installed-store';
import {
	createMemoryInstallationRepository,
	createTestInstalledStore
} from '../../../test-mocks/plugin-installation-repository';
import type { InstalledOfficialPluginRecord } from './official-plugin-types';
import type { OfficialPluginRuntimeActivator } from './runtime-activator';
import type { OfficialPluginAssetPipeline } from './asset-pipeline';
import type { OfficialPluginCatalogClient } from './catalog-client';

async function fixture(initialize = true, broadcast = false) {
	let persisted: unknown = null;
	const engine = {
		storage: {
			getPluginData: async () => structuredClone(persisted),
			setPluginData: async (_pluginId: string, _key: string, value: unknown) => {
				persisted = structuredClone(value);
			}
		},
		clearDefaultTheme: vi.fn()
	} as unknown as ChronosEngine;
	const store = new OfficialPluginInstalledStore(createMemoryInstallationRepository(engine), {
		broadcast
	});
	const other = createTestInstalledStore(engine);
	const active = new Map<string, number | undefined>();
	const started = Promise.withResolvers<void>();
	const release = Promise.withResolvers<void>();
	const activated = Promise.withResolvers<void>();
	const runtime = {
		get registeredIds() {
			return active.keys();
		},
		isActive: (id: string, revision?: number) =>
			active.has(id) && (revision === undefined || active.get(id) === revision),
		accept: (record: InstalledOfficialPluginRecord) =>
			active.set(record.manifest.id, record.revision),
		activate: vi.fn(async (record: InstalledOfficialPluginRecord) => {
			if (record.manifest.id === 'slow-plugin') {
				started.resolve();
				await release.promise;
			}
			active.set(record.manifest.id, record.revision);
			if (record.manifest.id === 'slow-plugin') activated.resolve();
		}),
		deactivate: vi.fn(async (id: string) => {
			active.delete(id);
		}),
		disposeAll: () => active.clear()
	};
	const service = new OfficialPluginService(engine, {
		installedStore: store,
		runtimeActivator: runtime as unknown as OfficialPluginRuntimeActivator,
		assetPipeline: {} as OfficialPluginAssetPipeline,
		catalogClient: {} as OfficialPluginCatalogClient,
		hostVersion: '1'
	});
	vi.spyOn(service, 'retryPendingUpdates').mockResolvedValue();
	if (initialize) await service.init();
	const record = (id: string): InstalledOfficialPluginRecord => ({
		manifest: { id, version: '1' } as never,
		acceptedHostVersion: '1',
		origin: { kind: 'user' },
		installedAt: 1
	});
	return { service, store, other, active, started, release, activated, record, runtime };
}

describe('runtime follows external installation changes', () => {
	it('publishes ready status after a failed cached activation succeeds on retry', async () => {
		const { service, store, other, record, runtime } = await fixture();
		const id = 'external-plugin';
		try {
			runtime.activate.mockRejectedValueOnce(new Error('Temporary activation failure'));
			await other.upsert(record(id));
			store.invalidate();
			await expect(service.waitForSettled()).rejects.toThrow('Plugin restoration failed');
			expect(service.getUpdateStatus(id)?.status).toBe('failed');
			expect(service.isPluginActive(id)).toBe(false);

			const observed: ReturnType<typeof service.getUpdateStatus>[] = [];
			const subscription = service.onChanged(() => observed.push(service.getUpdateStatus(id)));
			store.invalidate();
			await service.waitForSettled();

			expect(service.isPluginActive(id)).toBe(true);
			expect(service.listFailures().has(id)).toBe(false);
			expect(service.getUpdateStatus(id)).toEqual({ status: 'ready' });
			expect(observed.at(-1)).toEqual({ status: 'ready' });
			subscription.dispose();
		} finally {
			service.dispose();
		}
	});

	it('deactivates a plugin removed while its asynchronous activation is pending', async () => {
		const { service, store, other, started, release, activated } = await fixture();
		try {
			await other.upsert({
				manifest: { id: 'slow-plugin', version: '1' } as never,
				acceptedHostVersion: '1',
				origin: { kind: 'user' },
				installedAt: 1
			});
			store.invalidate();
			await started.promise;
			await other.remove('slow-plugin');
			store.invalidate();
			release.resolve();
			await activated.promise;
			await vi.waitFor(() => expect(service.isPluginActive('slow-plugin')).toBe(false));
			expect(service.getInstalled('slow-plugin')).toBeUndefined();
		} finally {
			release.resolve();
			service.dispose();
		}
	});

	it('runs another pass for an installation added during asynchronous activation', async () => {
		const { service, store, other, started, release, record } = await fixture();
		try {
			await other.upsert(record('slow-plugin'));
			store.invalidate();
			await started.promise;
			await other.upsert(record('next-plugin'));
			store.invalidate();
			release.resolve();
			await vi.waitFor(() => expect(service.isPluginActive('next-plugin')).toBe(true));
			expect(service.isPluginActive('slow-plugin')).toBe(true);
		} finally {
			release.resolve();
			service.dispose();
		}
	});

	it('resolves waitForSettled for deferred incompatible plugins while still rejecting failures or compatible inactive records', async () => {
		const { service, store, other, active, record } = await fixture();
		try {
			await other.upsert({
				manifest: { id: 'pending-official', version: '0' } as never,
				manifestUrl: '/official-plugins/manifests/pending-official.manifest.json',
				origin: { kind: 'user' },
				installedAt: 1
			});
			await other.upsert({
				manifest: { id: 'unconfirmed-external', version: '0' } as never,
				manifestUrl: 'https://cdn.example.com/plugins/unconfirmed/manifest.json',
				acceptedHostVersion: '0',
				origin: { kind: 'user' },
				installedAt: 1
			});
			store.invalidate();

			await expect(service.waitForSettled()).resolves.toBeUndefined();
			expect(service.getUpdateStatus('pending-official')?.status).toBe('pending');
			expect(service.getUpdateStatus('unconfirmed-external')?.status).toBe('confirmation-required');

			await other.upsert(record('compatible-plugin'));
			store.invalidate();
			await expect(service.waitForSettled()).resolves.toBeUndefined();

			active.delete('compatible-plugin');
			await expect(service.waitForSettled()).rejects.toThrow(
				'Plugin restoration failed: compatible-plugin'
			);
		} finally {
			service.dispose();
		}
	});

	it.each([true, false])(
		'reconciles an installation during initial restoration (broadcast=%s)',
		async (announced) => {
			const { service, store, other, record, started, release, active } = await fixture(false);
			try {
				await other.upsert(record('slow-plugin'));
				const startup = service.init();
				await started.promise;
				await other.upsert(record('next-plugin'));
				if (announced) store.invalidate();
				release.resolve();
				await startup;
				await service.waitForSettled();
				expect([...active.keys()]).toEqual(['slow-plugin', 'next-plugin']);
			} finally {
				release.resolve();
				service.dispose();
			}
		}
	);

	it('withdraws stale status and failures on an external uninstall', async () => {
		const { service, store, other, record, runtime } = await fixture();
		try {
			runtime.activate.mockRejectedValueOnce(new Error('broken cache'));
			await other.upsert(record('broken'));
			store.invalidate();
			await expect(service.waitForSettled()).rejects.toThrow('broken');
			await other.remove('broken');
			store.invalidate();
			await service.waitForSettled();
			expect(service.getUpdateStatus('broken')).toBeUndefined();
			expect([...service.listFailures()]).toEqual([]);
		} finally {
			service.dispose();
		}
	});

	it('keeps external publication blocked until a failed reconciliation is retried', async () => {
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
		const { service, store, other, record } = await fixture(true, true);
		try {
			await other.upsert(record('external-plugin'));
			broadcast();
			await service.waitForSettled();
			await other.remove('external-plugin');
			vi.spyOn(store, 'load').mockRejectedValueOnce(new Error('database unavailable'));
			broadcast();
			await expect(service.waitForSettled()).rejects.toThrow('database unavailable');
			broadcast();
			await service.waitForSettled();
			expect(service.isPluginActive('external-plugin')).toBe(false);
		} finally {
			service.dispose();
			vi.unstubAllGlobals();
		}
	});
});
