import { describe, expect, it, vi } from 'vite-plus/test';
import type { ChronosEngine, PluginManifest } from '@chronos/core';
import { OfficialPluginService } from './official-plugin-service';
import { createTestInstalledStore } from '../../../test-mocks/plugin-installation-repository';
import type { OfficialPluginAssetPipeline } from './asset-pipeline';
import type { OfficialPluginRuntimeActivator } from './runtime-activator';
import type { OfficialPluginCatalogClient } from './catalog-client';
import type { InstalledOfficialPluginRecord } from './official-plugin-types';

const manifest = {
	id: 'theme-image',
	version: '1.0.0',
	type: 'theme',
	bundleFormat: 'esm',
	colorsUrl: 'https://theme.test/colors.json',
	colorsSha256: 'a'.repeat(64)
} as PluginManifest;

async function setup() {
	let state: unknown = null;
	const persist = vi.fn(async (_pluginId: string, _key: string, value: unknown) => {
		state = structuredClone(value);
	});
	const engine = {
		state: { userPreferences: {} },
		storage: {
			getPluginData: async () => structuredClone(state),
			setPluginData: persist,
			clearPluginData: vi.fn()
		},
		notify: vi.fn(),
		assertPluginRemovable: vi.fn(),
		clearDefaultTheme: vi.fn()
	} as unknown as ChronosEngine;
	const initial = {
		manifest,
		origin: { kind: 'user' as const },
		installedAt: 1,
		acceptedHostVersion: '1.0.0',
		wallpaperAssetId: 'old-image'
	};
	const blobs = new Map<string, Blob>([
		['old-image', new Blob(['old'])],
		['custom-wallpaper', new Blob(['user'])]
	]);
	const images = {
		put: vi.fn(async (id: string, blob: Blob) => {
			blobs.set(id, blob);
		}),
		delete: vi.fn(async (id: string) => {
			blobs.delete(id);
		})
	};
	const store = createTestInstalledStore(engine, images);
	await store.upsert(initial);
	const previous = store.find(manifest.id)!;
	const nextBlob = new Blob(['new']);
	const download = vi.fn().mockResolvedValue({ colorsJson: '{}', wallpaper: nextBlob });
	let active: InstalledOfficialPluginRecord | undefined = previous;
	const runtime = {
		get registeredIds() {
			return active ? [manifest.id] : [];
		},
		get activeRecord() {
			return active;
		},
		isActive: () => Boolean(active),
		accept: vi.fn(),
		activate: vi.fn(async (record: InstalledOfficialPluginRecord) => {
			active = record;
		}),
		deactivate: vi.fn(async () => {
			active = undefined;
		}),
		disposeAll: () => {
			active = undefined;
		}
	};
	const service = new OfficialPluginService(engine, {
		hostVersion: '1.0.0',
		installedStore: store,
		runtimeActivator: runtime as unknown as OfficialPluginRuntimeActivator,
		assetPipeline: { download } as unknown as OfficialPluginAssetPipeline,
		catalogClient: {} as OfficialPluginCatalogClient
	});
	return { engine, service, store, previous, blobs, images, nextBlob, runtime, persist, download };
}
describe('theme image replacement lifecycle', () => {
	it('preserves an installation created in another window while removing an absent plugin', async () => {
		const { service, store, engine, runtime, previous } = await setup();
		const other = createTestInstalledStore(engine);
		try {
			await service.uninstall(manifest.id);
			runtime.deactivate.mockImplementationOnce(async () => {
				await other.upsert(previous);
			});
			await expect(service.uninstall(manifest.id)).rejects.toThrow(
				'Plugin changed during uninstall'
			);
			await store.load();
			expect(store.find(manifest.id)).toEqual(other.find(manifest.id));
			expect(store.find(manifest.id)?.manifest).toEqual(manifest);
		} finally {
			other.dispose();
			service.dispose();
		}
	});

	it('waits through failed uninstall rollback before allowing external publication', async () => {
		const { service, store, runtime, persist, previous, blobs } = await setup();
		persist.mockRejectedValueOnce(new Error('transaction failed'));
		const restoring = Promise.withResolvers<void>();
		const restored = Promise.withResolvers<void>();
		const activate = runtime.activate.getMockImplementation()!;
		runtime.activate.mockImplementationOnce(async (record) => {
			restoring.resolve();
			await restored.promise;
			await activate(record);
		});
		const uninstall = service.uninstall(manifest.id);
		const rejected = expect(uninstall).rejects.toThrow('transaction failed');
		await restoring.promise;
		let settled = false;
		const stable = service.waitForSettled().then(() => {
			settled = true;
		});
		await Promise.resolve();
		expect(settled).toBe(false);
		restored.resolve();
		await rejected;
		await stable;
		expect(runtime.isActive()).toBe(true);
		expect(store.find(manifest.id)?.revision).toBe(previous.revision);
		expect(blobs.has('old-image')).toBe(true);
		service.dispose();
	});

	it('rejects external publication if uninstall rollback cannot restore the installed runtime', async () => {
		const { service, runtime, persist } = await setup();
		persist.mockRejectedValueOnce(new Error('transaction failed'));
		runtime.activate.mockRejectedValueOnce(new Error('restore failed'));
		await expect(service.uninstall(manifest.id)).rejects.toThrow('could not be restored');
		await expect(service.waitForSettled()).rejects.toThrow('Plugin restoration failed');
		service.dispose();
	});
	it('does not revive a plugin removed by another window during asynchronous rollback', async () => {
		const { engine, service, store, runtime } = await setup();
		vi.spyOn(service, 'retryPendingUpdates').mockResolvedValue();
		await service.install(manifest);
		await service.init();
		const other = createTestInstalledStore(engine);
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const activate = runtime.activate.getMockImplementation()!;
		runtime.activate.mockRejectedValueOnce(new Error('candidate failed'));
		runtime.activate.mockImplementationOnce(async (record) => {
			started.resolve();
			await release.promise;
			await activate(record);
		});
		const installing = service.install(manifest);
		const rejected = expect(installing).rejects.toThrow('candidate failed');
		try {
			await started.promise;
			await other.remove(manifest.id);
			store.invalidate();
			await vi.waitFor(() => expect(store.find(manifest.id)).toEqual(other.find(manifest.id)));
			release.resolve();
			await rejected;
			await vi.waitFor(() => expect(service.isPluginActive(manifest.id)).toBe(false));
			expect(service.getInstalled(manifest.id)).toBeUndefined();
		} finally {
			release.resolve();
			service.dispose();
			other.dispose();
			vi.restoreAllMocks();
		}
	});

	it('reconciles external replacement after a busy local installation fails', async () => {
		const { engine, service, store, runtime } = await setup();
		vi.spyOn(service, 'retryPendingUpdates').mockResolvedValue();
		await service.install(manifest);
		await service.init();
		const other = createTestInstalledStore(engine);
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		runtime.activate.mockImplementationOnce(async () => {
			started.resolve();
			await release.promise;
			throw new Error('candidate failed');
		});
		const installing = service.install(manifest);
		const rejected = expect(installing).rejects.toThrow('candidate failed');
		try {
			await started.promise;
			await other.upsert({ ...store.find(manifest.id)!, colorsJson: '{"replacement":true}' });
			store.invalidate();
			await vi.waitFor(() => expect(store.find(manifest.id)).toEqual(other.find(manifest.id)));
			release.resolve();
			await rejected;
			await vi.waitFor(() => expect(service.isPluginActive(manifest.id)).toBe(true));
			expect(runtime.activeRecord?.colorsJson).toBe('{"replacement":true}');
		} finally {
			release.resolve();
			service.dispose();
			other.dispose();
			vi.restoreAllMocks();
		}
	});

	it('keeps old resources until persistence succeeds, then retires only the old theme image', async () => {
		const { service, store, blobs, nextBlob, runtime } = await setup();
		await service.install(manifest);
		const next = store.find(manifest.id)!;
		expect(blobs.get(next.wallpaperAssetId!)).toBe(nextBlob);
		expect(blobs.has('old-image')).toBe(false);
		expect(blobs.has('custom-wallpaper')).toBe(true);
		expect(runtime.deactivate).toHaveBeenCalledWith(manifest.id, { revertThemes: false });
		expect(JSON.stringify(next)).not.toContain('blob');
		expect(blobs.has(next.wallpaperAssetId!)).toBe(true);
		await service.uninstall(manifest.id);
		expect([...blobs.keys()]).toEqual(['custom-wallpaper']);
	});
	it.each([
		{ stage: 'activation', reinstall: false },
		{ stage: 'activation', reinstall: true }
	])(
		'rejects a stale install after another window removes it during $stage (reinstall=$reinstall)',
		async ({ stage, reinstall }) => {
			const { engine, service, store, previous, blobs, runtime } = await setup();
			const other = createTestInstalledStore(engine);
			const started = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			const activate = runtime.activate.getMockImplementation()!;
			runtime.activate.mockImplementationOnce(async (record) => {
				await activate(record);
				started.resolve();
				await release.promise;
			});
			const installing = service.install(manifest);
			const rejected = expect(installing).rejects.toThrow('Plugin changed');
			await started.promise;
			try {
				await other.remove(manifest.id);
				blobs.delete('old-image');
				if (reinstall) {
					blobs.set('replacement-image', new Blob(['replacement']));
					await other.upsert({
						...previous,
						manifest: { ...manifest, version: '2.0.0' },
						wallpaperAssetId: 'replacement-image'
					});
				}
				store.invalidate();
			} finally {
				release.resolve();
			}
			await rejected;
			await store.load();
			expect(store.find(manifest.id)).toEqual(other.find(manifest.id));
			expect([...blobs.keys()]).toEqual(
				reinstall ? ['custom-wallpaper', 'replacement-image'] : ['custom-wallpaper']
			);
			if (stage === 'activation') expect(runtime.isActive()).toBe(false);
		}
	);

	it.each(['activation', 'persistence', 'download'])(
		'preserves the old theme and image on %s failure',
		async (failure) => {
			const { service, store, previous, blobs, runtime, persist, download } = await setup();
			if (failure === 'activation') runtime.activate.mockRejectedValueOnce(new Error('activation'));
			if (failure === 'persistence') persist.mockRejectedValueOnce(new Error('persistence'));
			if (failure === 'download') download.mockRejectedValueOnce(new Error('download'));
			await expect(service.install(manifest)).rejects.toThrow(failure);
			expect(store.find(manifest.id)).toEqual(previous);
			expect([...blobs.keys()]).toEqual(['old-image', 'custom-wallpaper']);
			expect(runtime.activeRecord).toEqual(previous);
		}
	);

	it('rechecks the installation after a failed uninstall restores its runtime', async () => {
		const { engine, service, store, runtime, persist } = await setup();
		const other = createTestInstalledStore(engine);
		persist.mockRejectedValueOnce(new Error('transaction failed'));
		const activate = runtime.activate.getMockImplementation()!;
		runtime.activate.mockImplementationOnce(async (record) => {
			await other.remove(record.manifest.id);
			await activate(record);
		});
		try {
			await expect(service.uninstall(manifest.id)).rejects.toThrow('transaction failed');
			await service.waitForSettled();
			expect(service.isPluginActive(manifest.id)).toBe(false);
			expect(store.find(manifest.id)).toBeUndefined();
		} finally {
			service.dispose();
			other.dispose();
		}
	});
});
