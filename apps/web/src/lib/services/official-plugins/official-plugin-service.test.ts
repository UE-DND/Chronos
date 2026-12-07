import { describe, expect, it, vi, beforeEach, afterEach, type Mock } from 'vite-plus/test';
import type { ImageRepository } from '#lib/storage/image-repository.ts';
import { HOST_BUILD } from '#lib/config/app-meta.ts';
import {
	getDefaultWebPlatform,
	setHostPlatform,
	resetHostPlatform
} from '#lib/platform/host-platform.ts';

const environment = vi.hoisted(() => ({ dev: false }));
vi.mock('$app/env', () => ({
	get dev() {
		return environment.dev;
	}
}));
import { ChronosEngine } from '@chronos/core';
import type {
	ChronosEnv,
	HttpRequestOptions,
	HttpResponse,
	StorageChangeEvent
} from '@chronos/core';
import { DEFAULT_USER_PREFERENCES, PLUGIN_CONFIG_STORAGE_KEY } from '@chronos/core';
import { OfficialPluginService } from './official-plugin-service';
import { OfficialPluginAssetPipeline } from './asset-pipeline';
import { OfficialPluginCatalogClient } from './catalog-client';
import { OfficialPluginInstalledStore } from './installed-store';
import { OfficialPluginRuntimeActivator } from './runtime-activator';
import { INSTALLED_STORAGE_KEY, OFFICIAL_PLUGINS_PLUGIN_ID } from './official-plugin-types';
import { loadEsmPluginFromCode } from './plugin-bundle';
import type { OfficialPluginCatalog, PluginManifest } from '@chronos/core';

type HttpMock = Mock<(url: string, options?: HttpRequestOptions) => Promise<HttpResponse>>;

const SAMPLE_BUNDLE = `
export default {
  id: 'test-plugin',
  name: function () { return 'Test'; },
  version: '1.0.0',
  apply: function (ctx) {
    ctx.registerSlot('mine.item', {
      id: 'test-item',
      sectionId: 'app-support',
      title: function () { return 'Test'; },
      href: '/test',
      order: 1
    });
  }
};
`;

function httpResponse(overrides: Partial<HttpResponse> = {}): HttpResponse {
	return {
		status: 200,
		statusText: 'OK',
		headers: {},
		ok: true,
		text: async () => '',
		json: async <T>() => undefined as T,
		bytes: async () => new Uint8Array(),
		...overrides
	};
}

function createMockEnv(httpRequest: HttpMock = vi.fn()) {
	const kv = new Map<string, unknown>();

	const env: ChronosEnv = {
		platform: 'node',
		http: {
			request: httpRequest
		},
		storage: {
			getTimetable: async () => null,
			listTimetables: async () => [],
			saveTimetable: async () => {},
			deleteTimetable: async () => {},
			getActiveTimetableId: async () => null,
			setActiveTimetableId: async () => {},
			queryCourses: async () => [],
			getPreferences: async () => ({ ...DEFAULT_USER_PREFERENCES }),
			savePreferences: async () => {},
			getPluginData: async <T>(pluginId: string, key: string): Promise<T | null> =>
				(kv.get(`${pluginId}:${key}`) as T) ?? null,
			setPluginData: async <T>(pluginId: string, key: string, val: T): Promise<void> => {
				kv.set(`${pluginId}:${key}`, val);
			},
			deletePluginData: async (pluginId: string, key: string): Promise<void> => {
				kv.delete(`${pluginId}:${key}`);
			},
			clearPluginData: async (pluginId: string): Promise<void> => {
				for (const key of kv.keys()) {
					if (key.startsWith(`${pluginId}:`)) kv.delete(key);
				}
			},
			onChanged: (_l: (e: StorageChangeEvent) => void) => ({ dispose: () => {} })
		},
		vault: {
			isSupported: async () => false,
			storeSecret: vi.fn(),
			getSecret: vi.fn(),
			removeSecret: vi.fn()
		},
		runtime: {
			sha256: async (data: string) => {
				const { createHash } = await import('node:crypto');
				return createHash('sha256').update(data).digest('hex');
			}
		}
	};

	return { env, httpRequest };
}

function createService(
	engine: ChronosEngine,
	hostVersion = '0.4.1',
	hostBuild?: typeof HOST_BUILD,
	images?: ImageRepository
): OfficialPluginService {
	const installedStore = new OfficialPluginInstalledStore(engine, undefined, images);
	const runtimeActivator = new OfficialPluginRuntimeActivator(engine, (pluginId) =>
		installedStore.find(pluginId)
	);
	return new OfficialPluginService(engine, {
		catalogClient: new OfficialPluginCatalogClient(engine),
		assetPipeline: new OfficialPluginAssetPipeline(engine),
		installedStore,
		runtimeActivator,
		hostVersion,
		hostBuild
	});
}

const OFFICIAL_MANIFEST_URL = '/official-plugins/manifests/test-plugin.manifest.json';

describe('loadEsmPluginFromCode', () => {
	it('parses export default ESM plugin objects', async () => {
		const plugin = await loadEsmPluginFromCode(SAMPLE_BUNDLE);
		expect(plugin.id).toBe('test-plugin');
		expect(typeof plugin.apply).toBe('function');
	});

	it('rejects bundles without apply()', async () => {
		await expect(loadEsmPluginFromCode('export default { id: "x" };')).rejects.toThrow(
			/Invalid plugin bundle/
		);
	});

	it('does not fall back to named export plugin', async () => {
		const namedOnly = `
export const plugin = {
  id: 'named-plugin',
  name: function () { return 'Named'; },
  version: '1.0.0',
  apply: function () {}
};
`;
		await expect(loadEsmPluginFromCode(namedOnly)).rejects.toThrow(/Invalid plugin bundle/);
	});
});

describe('OfficialPluginService', () => {
	let engine: ChronosEngine;
	let service: OfficialPluginService;
	let httpRequest: HttpMock;
	let onNotification: ReturnType<typeof vi.fn>;

	afterEach(() => {
		resetHostPlatform();
		environment.dev = false;
		vi.unstubAllGlobals();
		vi.useRealTimers();
	});

	it.each([true, false])(
		'handles a nonresponsive worker during bootstrap (dev=%s)',
		async (dev) => {
			environment.dev = dev;
			vi.useFakeTimers();
			const postMessage = vi.fn();
			vi.stubGlobal('navigator', { serviceWorker: { controller: { postMessage } } });
			service = createService(engine, HOST_BUILD.version, HOST_BUILD);
			vi.spyOn(service, 'retryPendingUpdates').mockResolvedValue();
			const pending = service.init();
			const assertion = dev
				? expect(pending).resolves.toBeUndefined()
				: expect(pending).rejects.toMatchObject({ code: 'download_failed' });
			if (!dev) await vi.waitFor(() => expect(postMessage).toHaveBeenCalledOnce());
			await vi.advanceTimersByTimeAsync(3000);
			await assertion;
			expect(postMessage).toHaveBeenCalledTimes(dev ? 0 : 1);
			if (dev) expect(service.installationStore.hostGeneration).toBe(HOST_BUILD.buildId);
			service.dispose();
		}
	);

	beforeEach(async () => {
		httpRequest = vi.fn();
		onNotification = vi.fn();
		const mock = createMockEnv(httpRequest);
		engine = new ChronosEngine({
			env: mock.env,
			onNotification: onNotification as (message: string, type: 'error' | 'info' | 'warn') => void
		});
		await engine.init();
		service = createService(engine);
	});
	it('keeps ownership unchanged when native recovery times out, even if its response arrives later', async () => {
		vi.useFakeTimers();
		let finish!: () => void;
		const state = { phase: 'idle' as const, percent: null, canCancel: false };
		setHostPlatform({
			...getDefaultWebPlatform(),
			isNative: true,
			platformType: 'android',
			getUpdateAction: () => ({
				mode: 'native-apk',
				canApplyInApp: true,
				actionLabelKey: 'test',
				applyUpdate: async () => {},
				native: {
					getState: () =>
						new Promise((resolve) => {
							finish = () => resolve(state);
						}),
					subscribe: async () => () => {},
					continueUpdate: async () => state,
					cancelUpdate: async () => state
				}
			})
		});
		service = createService(engine, HOST_BUILD.version, { ...HOST_BUILD, target: 'mobile' });
		const startHost = vi.spyOn(service.installationStore, 'startHost');
		const pending = service.init();
		const rejected = expect(pending).rejects.toThrow('native-recovery');
		await vi.advanceTimersByTimeAsync(3000);
		await rejected;
		finish();
		await Promise.resolve();
		expect(startHost).not.toHaveBeenCalled();
		expect(service.installationStore.hostGeneration).toBe('');
		service.dispose();
	});

	it('fetches and parses official plugin catalog', async () => {
		const catalog: OfficialPluginCatalog = {
			version: 1,
			updatedAt: Date.now(),
			manifests: ['/official-plugins/manifests/test.manifest.json']
		};

		httpRequest.mockResolvedValueOnce(
			httpResponse({
				json: async <T>() => catalog as T
			})
		);

		const result = await service.fetchCatalog('/official-plugins/catalog.json');
		expect(result.manifests.length).toBe(1);
	});

	it('installs plugin via loadPlugin after sha256 verification', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => SAMPLE_BUNDLE }));

		await service.install(manifest);
		expect(engine.isPluginLoaded('test-plugin')).toBe(true);
		expect(service.listInstalled().length).toBe(1);
	});

	it('rejects install when sha256 mismatch', async () => {
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: 'deadbeef'
		};

		httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));

		await expect(service.install(manifest)).rejects.toThrow(/integrity check failed/);
	});

	it('does not persist record when activation fails', async () => {
		const mismatchedBundle = SAMPLE_BUNDLE.replace("id: 'test-plugin'", "id: 'other-plugin'");
		const hash = await engine.env.runtime.sha256(mismatchedBundle);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => mismatchedBundle }));

		await expect(service.install(manifest)).rejects.toThrow(/id mismatch/);
		expect(service.getInstalled('test-plugin')).toBeUndefined();
		expect(service.listInstalled()).toHaveLength(0);
	});

	it('uninstalls plugin and clears engine state', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest);
		await service.uninstall('test-plugin');
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
	});

	it('uninstall wipes plugin-namespaced data', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest);

		await engine.storage.setPluginData('test-plugin', 'wallpaper_image', { base64: 'x' });
		expect(await engine.storage.getPluginData('test-plugin', 'wallpaper_image')).not.toBeNull();

		await service.uninstall('test-plugin');

		expect(await engine.storage.getPluginData('test-plugin', 'wallpaper_image')).toBeNull();
		expect(
			await engine.storage.getPluginData('core.official-plugins', 'installed_plugins')
		).not.toBeNull();
	});

	it('keeps one installed record and activation across repeated initialization', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		await engine.loadPlugin(await loadEsmPluginFromCode(SAMPLE_BUNDLE));
		expect(engine.slots.getSlotItem('mine.item', 'test-item')).toBeDefined();

		await engine.storage.setPluginData('core.official-plugins', 'installed_plugins', {
			records: [
				{
					manifest,
					acceptedHostVersion: '0.4.1',
					code: SAMPLE_BUNDLE,
					origin: { kind: 'user' as const },
					installedAt: Date.now()
				}
			],
			removed: [],
			revision: 0,
			generation: '',
			seeded: true
		});

		const loadPluginSpy = vi.spyOn(engine, 'loadPlugin');
		await service.init();

		await service.init();
		expect(loadPluginSpy).toHaveBeenCalledTimes(1);
		expect(engine.isPluginLoaded('test-plugin')).toBe(true);
		expect(engine.slots.getSlotItem('mine.item', 'test-item')).toBeDefined();
		expect(service.listInstalled()).toHaveLength(1);

		const stored = await engine.storage.getPluginData<{ records: unknown[] }>(
			'core.official-plugins',
			'installed_plugins'
		);
		expect(stored?.records).toHaveLength(1);
	});

	it('rejects reset while host preparation is in flight before a persisted lock exists', async () => {
		const entered = Promise.withResolvers<void>();
		const loaded =
			Promise.withResolvers<import('./official-plugin-types').InstalledOfficialPluginRecord[]>();
		vi.spyOn(service.installationStore, 'load').mockImplementationOnce(async () => {
			entered.resolve();
			return loaded.promise;
		});
		const preparing = service.prepareHostUpdate({
			host: { ...HOST_BUILD, buildId: 'next' },
			pluginCatalogUrl: 'https://example.com/catalog.json',
			requiredPluginIds: []
		});
		await entered.promise;
		try {
			await expect(service.resetAfterFactoryClear()).rejects.toThrow();
			expect(service.installationStore.prepared).toBeUndefined();
		} finally {
			loaded.resolve([]);
		}
		await preparing;
	});

	it('reset waits for an aborted install before stopping runtime', async () => {
		const started = Promise.withResolvers<void>();
		const download = Promise.withResolvers<HttpResponse>();
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { en: 'Test' },
			description: { en: 'Test' },
			author: 'Test',
			version: '1.0.0',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/b.js',
			sha256: await engine.runtime.sha256(SAMPLE_BUNDLE)
		};
		httpRequest.mockImplementationOnce(async () => {
			started.resolve();
			return download.promise;
		});
		const installing = service.install(manifest).catch((error: unknown) => error);
		await started.promise;
		let stopped = false;
		const stopping = service.resetAfterFactoryClear().then(() => {
			stopped = true;
		});
		await Promise.resolve();
		expect(stopped).toBe(false);
		download.resolve(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		expect(await installing).toMatchObject({ name: 'AbortError' });
		await stopping;
		expect(service.listInstalled()).toEqual([]);
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
	});

	it('resetAfterFactoryClear unloads plugins and clears installed cache', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest);
		expect(engine.isPluginLoaded('test-plugin')).toBe(true);
		expect(service.listInstalled()).toHaveLength(1);

		await service.resetAfterFactoryClear();

		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
		expect(service.listInstalled()).toHaveLength(0);
		expect(service.isPluginActive('test-plugin')).toBe(false);
	});

	it('installs from manifest URL', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Link' },
			version: '1.0.0',
			description: { 'zh-CN': 'Link plugin' },
			author: 'Community',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: 'bundle.js',
			sha256: hash
		};
		const manifestUrl = 'https://cdn.example.com/plugins/link/manifest.json';

		httpRequest.mockImplementation(async (url: string) => {
			if (url === manifestUrl) {
				return httpResponse({ json: async <T>() => manifest as T });
			}
			if (url.startsWith('https://cdn.example.com/plugins/link/bundle.js')) {
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			}
			throw new Error(`Unexpected URL: ${url}`);
		});

		await service.installFromManifestUrl(manifestUrl);
		expect(engine.isPluginLoaded('test-plugin')).toBe(true);
		expect(httpRequest).toHaveBeenCalledWith(
			expect.stringContaining('https://cdn.example.com/plugins/link/bundle.js?v='),
			expect.anything()
		);
	});

	it('installs a version-pinned remote plugin, then restores it offline from the same store', async () => {
		const url =
			'https://ue-dnd.github.io/Chronos/plugins/releases/0.4.1/manifests/revision/test-plugin.manifest.json';
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: {},
			description: {},
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			version: '0.4.1',
			bundleUrl: '../../bundles/test-plugin/revision/bundle.js',
			sha256: hash
		};
		httpRequest.mockImplementation(async (path) =>
			path === url
				? httpResponse({ json: async <T>() => manifest as T })
				: httpResponse({ text: async () => SAMPLE_BUNDLE })
		);
		await service.installFromManifestUrl(url);
		expect(service.getInstalled('test-plugin')?.code).toBe(SAMPLE_BUNDLE);
		service.dispose();
		const restoredEngine = new ChronosEngine({ env: engine.env, onNotification: vi.fn() });
		await restoredEngine.init();
		const restored = createService(restoredEngine);
		httpRequest.mockRejectedValue(new Error('offline'));
		await restored.init();
		expect(restoredEngine.isPluginLoaded('test-plugin')).toBe(true);
		expect(restored.getInstalled('test-plugin')?.manifestUrl).toBe(url);
		restored.dispose();
	});
	it('rejects invalid manifest install URLs', async () => {
		await expect(service.installFromManifestUrl('javascript:alert(1)')).rejects.toThrow(
			/http or https/
		);
	});

	it('starts cached compatible plugins without waiting for catalog sync', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const completeManifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '0.4.1',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			cssUrl: '/style.css',
			cssSha256: await engine.runtime.sha256('.x{color:red}'),
			sha256: hash
		};

		await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
			records: [
				{
					manifest: completeManifest,
					code: SAMPLE_BUNDLE,
					cssCode: '.x{color:red}',
					manifestUrl: OFFICIAL_MANIFEST_URL,
					origin: { kind: 'user' as const },
					installedAt: Date.now()
				}
			],
			removed: [],
			revision: 0,
			generation: '',
			seeded: true
		});

		const syncSpy = vi
			.spyOn(
				Object.getPrototypeOf(service) as { syncWithHostCatalog(): Promise<void> },
				'syncWithHostCatalog'
			)
			.mockImplementation(() => new Promise(() => {}));

		try {
			const initPromise = service.init();
			await vi.waitFor(() => {
				expect(engine.isPluginLoaded('test-plugin')).toBe(true);
			});
			await expect(initPromise).resolves.toBeUndefined();
		} finally {
			syncSpy.mockRestore();
		}
	});

	it('syncs stale official plugins from catalog during init without notifications', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const staleManifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '0.4.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};
		const freshManifest: PluginManifest = {
			...staleManifest,
			version: '0.4.1'
		};

		await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
			records: [
				{
					manifest: staleManifest,
					code: SAMPLE_BUNDLE,
					manifestUrl: OFFICIAL_MANIFEST_URL,
					origin: { kind: 'user' as const },
					installedAt: Date.now()
				}
			],
			removed: [],
			revision: 0,
			generation: '',
			seeded: true
		});

		httpRequest.mockImplementation(async (url: string) => {
			if (url === '/official-plugins/catalog.json') {
				return httpResponse({
					json: async <T>() =>
						({
							version: 1,
							updatedAt: Date.now(),
							manifests: [OFFICIAL_MANIFEST_URL]
						}) as T
				});
			}
			if (url === OFFICIAL_MANIFEST_URL) {
				return httpResponse({ json: async <T>() => freshManifest as T });
			}
			if (
				url.split('?')[0] === '/test.bundle.js' ||
				url.split('?')[0] === 'http://localhost/test.bundle.js'
			) {
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			}
			throw new Error(`Unexpected URL: ${url}`);
		});

		await service.init();
		await service.retryPendingUpdates();

		expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.1');
		expect(onNotification).not.toHaveBeenCalled();
	});

	it('does not sync external link installs during init', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Link' },
			version: '0.4.0',
			description: { 'zh-CN': 'Link plugin' },
			author: 'Community',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: 'bundle.js',
			sha256: hash
		};
		const manifestUrl = 'https://cdn.example.com/plugins/link/manifest.json';

		await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
			records: [
				{
					manifest,
					code: SAMPLE_BUNDLE,
					manifestUrl,
					origin: { kind: 'user' as const },
					installedAt: Date.now()
				}
			],
			removed: [],
			revision: 0,
			generation: '',
			seeded: true
		});

		await service.init();

		expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.0');
		expect(httpRequest).not.toHaveBeenCalled();
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
		expect(service.getUpdateStatus('test-plugin')?.status).toBe('confirmation-required');
		await expect(service.waitForSettled()).resolves.toBeUndefined();
		await service.confirmHostCompatibility('test-plugin');
		expect(engine.isPluginLoaded('test-plugin')).toBe(true);
		expect(service.getInstalled('test-plugin')?.acceptedHostVersion).toBe('0.4.1');
	});

	it('rejects compatibility confirmation when another window replaces the plugin during activation', async () => {
		const other = new OfficialPluginInstalledStore(engine);
		await other.load();
		await other.upsert({
			manifest: {
				id: 'test-plugin',
				version: '0.4.0',
				type: 'tool',
				bundleFormat: 'esm',
				bundleUrl: 'bundle.js',
				sha256: await engine.runtime.sha256(SAMPLE_BUNDLE)
			} as PluginManifest,
			code: SAMPLE_BUNDLE,
			manifestUrl: 'https://cdn.example.com/plugin/manifest.json',
			origin: { kind: 'user' },
			installedAt: 1
		});
		await service.init();
		const load = engine.loadPlugin.bind(engine);
		vi.spyOn(engine, 'loadPlugin').mockImplementationOnce(async (...args) => {
			const handle = await load(...args);
			await other.upsert({
				...other.find('test-plugin')!,
				manifest: { ...other.find('test-plugin')!.manifest, version: '0.4.2' }
			});
			return handle;
		});
		await expect(service.confirmHostCompatibility('test-plugin')).rejects.toThrow('Plugin changed');
		await other.load();
		expect(other.find('test-plugin')?.manifest.version).toBe('0.4.2');
		expect(other.find('test-plugin')?.acceptedHostVersion).toBeUndefined();
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
	});

	it('retains incompatible official plugins without executing them when offline', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const staleManifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '0.4.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
			records: [
				{
					manifest: staleManifest,
					code: SAMPLE_BUNDLE,
					manifestUrl: OFFICIAL_MANIFEST_URL,
					origin: { kind: 'user' as const },
					installedAt: Date.now()
				}
			],
			removed: [],
			revision: 0,
			generation: '',
			seeded: true
		});

		httpRequest.mockRejectedValueOnce(new Error('offline'));

		await expect(service.init()).resolves.toBeUndefined();
		expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.0');
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
		await expect(service.waitForSettled()).resolves.toBeUndefined();
	});

	it('preserves plugin config when syncing stale official plugins during init', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const staleManifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '0.4.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};
		const freshManifest: PluginManifest = {
			...staleManifest,
			version: '0.4.1'
		};

		await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
			records: [
				{
					manifest: staleManifest,
					code: SAMPLE_BUNDLE,
					manifestUrl: OFFICIAL_MANIFEST_URL,
					origin: { kind: 'user' as const },
					installedAt: Date.now()
				}
			],
			removed: [],
			revision: 0,
			generation: '',
			seeded: true
		});
		await engine.storage.setPluginData('test-plugin', PLUGIN_CONFIG_STORAGE_KEY, {
			enabled: true
		});

		httpRequest.mockImplementation(async (url: string) => {
			if (url === '/official-plugins/catalog.json') {
				return httpResponse({
					json: async <T>() =>
						({
							version: 1,
							updatedAt: Date.now(),
							manifests: [OFFICIAL_MANIFEST_URL]
						}) as T
				});
			}
			if (url === OFFICIAL_MANIFEST_URL) {
				return httpResponse({ json: async <T>() => freshManifest as T });
			}
			if (
				url.split('?')[0] === '/test.bundle.js' ||
				url.split('?')[0] === 'http://localhost/test.bundle.js'
			) {
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			}
			throw new Error(`Unexpected URL: ${url}`);
		});

		await service.init();
		await service.retryPendingUpdates();

		expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.1');
		expect(await service.getPluginConfig<{ enabled: boolean }>('test-plugin')).toEqual({
			enabled: true
		});
	});

	it('does not resurrect cleared optional plugins when an old catalog request completes', async () => {
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { en: 'Test' },
			description: {},
			author: 'Chronos',
			version: '0.4.0',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: await engine.runtime.sha256(SAMPLE_BUNDLE)
		};
		await service.installationStore.upsert({
			manifest,
			manifestUrl: OFFICIAL_MANIFEST_URL,
			code: SAMPLE_BUNDLE,
			origin: { kind: 'user' },
			installedAt: 1
		});
		let finishCatalog!: (value: HttpResponse) => void;
		httpRequest.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					finishCatalog = resolve;
				})
		);
		httpRequest.mockImplementation(async (url) =>
			url === OFFICIAL_MANIFEST_URL
				? httpResponse({ json: async <T>() => ({ ...manifest, version: '0.4.1' }) as T })
				: httpResponse({ text: async () => SAMPLE_BUNDLE })
		);
		await service.init();
		const oldSync = service.retryPendingUpdates();
		await engine.storage.deletePluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY);
		const stopping = service.resetAfterFactoryClear();
		finishCatalog(
			httpResponse({
				json: async <T>() => ({ version: 1, manifests: [OFFICIAL_MANIFEST_URL] }) as T
			})
		);
		await stopping;
		service.resumeAfterFactoryClear();
		await service.init();
		await oldSync;
		expect(service.listInstalled()).toEqual([]);
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
		service.dispose();
	});

	it.each(['cancel', 'adopt', 'replace'] as const)(
		'cleans only transaction-cancelled wallpaper assets during %s',
		async (scenario) => {
			const assets = new Set(['retained', 'future']);
			const images = {
				delete: vi.fn(async (id: string) => {
					assets.delete(id);
				})
			} as unknown as ImageRepository;
			service = createService(engine, '0.4.1', undefined, images);
			const store = service.installationStore;
			const target = { ...HOST_BUILD, buildId: 'c'.repeat(64) };
			const record = (id: string, wallpaperAssetId: string) =>
				({
					manifest: { id },
					origin: { kind: 'user' },
					installedAt: 1,
					wallpaperAssetId
				}) as import('./official-plugin-types').InstalledOfficialPluginRecord;
			await store.upsert(record('theme', 'retained'));
			await store.prepare({
				target,
				revision: store.revision,
				records: [record('theme', 'future')],
				token: 'old',
				until: Date.now() + 10000
			});
			const other = new OfficialPluginInstalledStore(engine);
			const cancel = store.cancelPreparation.bind(store);
			vi.spyOn(store, 'cancelPreparation').mockImplementationOnce(async (token) => {
				if (scenario === 'adopt') await other.startHost(target);
				if (scenario === 'replace') {
					await other.cancelPreparation('old');
					await other.load();
					await other.prepare({
						target,
						revision: other.revision,
						records: [record('theme', 'future')],
						token: 'new',
						until: Date.now() + 10000
					});
				}
				return cancel(token);
			});
			await service.cancelHostPreparation('old');
			expect(assets.has('retained')).toBe(true);
			expect(assets.has('future')).toBe(scenario !== 'cancel');
			if (scenario === 'adopt') expect(store.find('theme')?.wallpaperAssetId).toBe('future');
			if (scenario === 'replace') expect(store.prepared?.token).toBe('new');
			service.dispose();
			other.dispose();
		}
	);

	it.each(['web', 'mobile', 'missing', 'integrity', 'canceled', 'changed'] as const)(
		'prepares future plugins without executing them (%s)',
		async (scenario) => {
			const hash = await engine.runtime.sha256(SAMPLE_BUNDLE);
			const manifest: PluginManifest = {
				id: 'test-plugin',
				name: { en: 'Test' },
				description: { en: '' },
				author: 'Chronos',
				version: '0.4.1',
				type: 'tool',
				toolGroup: 'utility',
				bundleFormat: 'esm',
				bundleUrl: 'https://ue-dnd.github.io/Chronos/plugins/releases/0.4.2/bundles/test.bundle.js',
				sha256: hash
			};
			await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
				records: [
					{
						manifest,
						code: SAMPLE_BUNDLE,
						origin: { kind: 'user' },
						installedAt: 1,
						manifestUrl: OFFICIAL_MANIFEST_URL
					}
				],
				removed: [],
				seeded: true,
				revision: 0,
				generation: ''
			});
			const url =
				'https://ue-dnd.github.io/Chronos/plugins/releases/0.4.2/manifests/abc/test-plugin.manifest.json';
			httpRequest.mockImplementation(async (path) => {
				if (path.endsWith('/catalog.json'))
					return httpResponse({
						json: async <T>() =>
							({ version: 1, updatedAt: 1, manifests: scenario === 'missing' ? [] : [url] }) as T
					});
				if (path === url)
					return httpResponse({ json: async <T>() => ({ ...manifest, version: '0.4.2' }) as T });
				return httpResponse({
					text: async () => {
						if (scenario === 'changed') await service.installationStore.remove('test-plugin');
						return scenario === 'integrity' ? 'wrong bytes' : SAMPLE_BUNDLE;
					}
				});
			});
			const load = vi.spyOn(engine, 'loadPlugin');
			const target = {
				version: '0.4.2',
				buildId: 'a'.repeat(64),
				sourceCommit: 'b'.repeat(40),
				profileId: 'chronos-default',
				deploymentId: 'pages',
				target: scenario === 'mobile' ? ('mobile' as const) : ('pages' as const)
			};
			const controller = new AbortController();
			if (scenario === 'canceled') controller.abort();
			const preparing = service.prepareHostUpdate(
				{
					host: target,
					requiredPluginIds: [],
					pluginCatalogUrl: 'https://ue-dnd.github.io/Chronos/plugins/releases/0.4.2/catalog.json'
				},
				undefined,
				{ signal: controller.signal }
			);
			if (!['web', 'mobile'].includes(scenario)) {
				await expect(preparing).rejects.toThrow();
				expect(service.installationStore.prepared).toBeUndefined();
				expect(load).not.toHaveBeenCalled();
				expect(service.getInstalled('test-plugin')?.manifest.version).toBe(
					scenario === 'changed' ? undefined : '0.4.1'
				);
				return;
			}
			await preparing;
			expect(service.installationStore.prepared?.until === null).toBe(scenario === 'mobile');
			expect(load).not.toHaveBeenCalled();
			expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.1');
			expect(service.installationStore.prepared?.records).toHaveLength(1);
			await expect(service.resetAfterFactoryClear()).rejects.toThrow();
			expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.1');
			await expect(service.installationStore.remove('test-plugin')).rejects.toThrow(
				'Application update in progress'
			);
			expect(load).not.toHaveBeenCalled();
			if (scenario === 'mobile') {
				const next = createService(engine, target.version, target);
				httpRequest.mockClear().mockRejectedValue(new Error('offline'));
				await next.init();
				expect(httpRequest).not.toHaveBeenCalled();
				expect(next.isPluginActive('test-plugin')).toBe(true);
				expect(next.getInstalled('test-plugin')?.manifest.version).toBe('0.4.2');
				next.dispose();
				await service.installationStore.load();
			} else await service.installationStore.startHost(target);
			expect(service.getInstalled('test-plugin')?.manifest.version).toBe('0.4.2');
			expect(service.getInstalled('test-plugin')).toBeDefined();
		}
	);

	it('installs plugin through installQueue with progress and state transitions', async () => {
		const queuedBundle = SAMPLE_BUNDLE.replace(/test-plugin/g, 'queued-plugin');
		const hash = await engine.env.runtime.sha256(queuedBundle);
		const manifest: PluginManifest = {
			id: 'queued-plugin',
			name: { 'zh-cn': 'Queued Plugin', en: 'Queued Plugin' },
			version: '1.0.0',
			bundleUrl: '/queued.bundle.js',
			bundleFormat: 'esm',
			description: { 'zh-cn': 'Queued description', en: 'Queued description' },
			author: 'Test Author',
			sha256: hash,
			type: 'tool',
			toolGroup: 'utility'
		};

		httpRequest.mockImplementation(async () => {
			return httpResponse({ text: async () => queuedBundle });
		});

		expect(service.installQueue.getTask('queued-plugin')).toBeUndefined();

		service.installQueue.enqueue(manifest);

		expect(service.installQueue.isBusy('queued-plugin')).toBe(true);

		await vi.waitFor(() => {
			expect(service.getInstalled('queued-plugin')).toBeDefined();
		});

		expect(service.installQueue.getTask('queued-plugin')).toBeUndefined();
		expect(service.isPluginActive('queued-plugin')).toBe(true);
	});

	it('rolls back active runtime when hot update activation fails', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest);
		expect(service.isPluginActive('test-plugin')).toBe(true);

		const mismatchedBundle = SAMPLE_BUNDLE.replace("id: 'test-plugin'", "id: 'other-plugin'");
		await expect(
			service.applyHotUpdate({
				id: 'test-plugin',
				code: mismatchedBundle,
				cssCode: null,
				colorsJson: null,
				iconThemeJson: null
			})
		).rejects.toThrow(/id mismatch/);

		expect(service.getInstalled('test-plugin')?.code).toBe(SAMPLE_BUNDLE);
		expect(service.isPluginActive('test-plugin')).toBe(true);
	});

	it('updates plugin assets through applyHotUpdate while preserving its data', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValueOnce(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest);
		await engine.storage.setPluginData('test-plugin', PLUGIN_CONFIG_STORAGE_KEY, {
			choice: 'kept'
		});
		await engine.storage.setPluginData('test-plugin', 'private', { draft: 'kept' });

		const updatedBundle = SAMPLE_BUNDLE.replace('Test', 'Updated');
		const updated = await service.applyHotUpdate({
			id: 'test-plugin',
			code: updatedBundle,
			cssCode: null,
			colorsJson: null,
			iconThemeJson: null
		});

		expect(updated.code).toBe(updatedBundle);
		expect(await engine.storage.getPluginData('test-plugin', PLUGIN_CONFIG_STORAGE_KEY)).toEqual({
			choice: 'kept'
		});
		expect(await engine.storage.getPluginData('test-plugin', 'private')).toEqual({ draft: 'kept' });
		expect(service.isPluginActive('test-plugin')).toBe(true);
	});

	it('rolls back runtime when an upgrade install is aborted after deactivation', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifestV1: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test plugin' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		const installedStore = new OfficialPluginInstalledStore(engine);
		const runtimeActivator = new OfficialPluginRuntimeActivator(engine, (pluginId) =>
			installedStore.find(pluginId)
		);
		const rollbackService = new OfficialPluginService(engine, {
			catalogClient: new OfficialPluginCatalogClient(engine),
			assetPipeline: new OfficialPluginAssetPipeline(engine),
			installedStore,
			runtimeActivator,
			hostVersion: '0.4.1'
		});

		httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await rollbackService.install(manifestV1);
		expect(rollbackService.getInstalled('test-plugin')?.manifest.version).toBe('1.0.0');
		expect(rollbackService.isPluginActive('test-plugin')).toBe(true);

		const controller = new AbortController();
		const originalDeactivate = runtimeActivator.deactivate.bind(runtimeActivator);
		const deactivateSpy = vi
			.spyOn(runtimeActivator, 'deactivate')
			.mockImplementation(async (pluginId, options) => {
				await originalDeactivate(pluginId, options);
				controller.abort();
			});

		const manifestV2: PluginManifest = {
			...manifestV1,
			version: '2.0.0'
		};

		await expect(
			rollbackService.install(manifestV2, undefined, { signal: controller.signal })
		).rejects.toMatchObject({ name: 'AbortError' });

		expect(rollbackService.getInstalled('test-plugin')?.manifest.version).toBe('1.0.0');
		expect(rollbackService.isPluginActive('test-plugin')).toBe(true);

		deactivateSpy.mockRestore();
	});
});

describe('profile preinstallation lifecycle', () => {
	async function setupProfile(prepare = true) {
		const { env, httpRequest } = createMockEnv();
		const engine = new ChronosEngine({ env });
		await engine.init();
		const colors = JSON.stringify({
			id: 'custom-default',
			name: 'Custom',
			variants: {
				light: { colors: { 'color.primary': '#123456' } },
				dark: { colors: { 'color.primary': '#654321' } }
			}
		});
		const theme: PluginManifest = {
			id: 'custom-theme',
			name: { en: 'Custom' },
			description: {},
			author: 'Test',
			version: '0.4.1',
			type: 'theme',
			bundleFormat: 'esm',
			themeId: 'custom-default',
			colorsUrl: '/custom.json',
			colorsSha256: await env.runtime.sha256(colors)
		};
		const tool: PluginManifest = {
			id: 'test-plugin',
			name: { en: 'Tool' },
			description: {},
			author: 'Test',
			version: '0.4.1',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.js',
			sha256: await env.runtime.sha256(SAMPLE_BUNDLE)
		};
		httpRequest.mockImplementation(async (url: string) => {
			const path = new URL(url, 'http://localhost').pathname;
			if (path === '/official-plugins/catalog.json')
				return httpResponse({
					json: async <T>() =>
						({
							version: 1,
							updatedAt: 0,
							manifests: [
								'/official-plugins/manifests/revision/custom-theme.manifest.json',
								'/official-plugins/manifests/revision/test-plugin.manifest.json'
							]
						}) as T
				});
			if (path === '/official-plugins/manifests/revision/custom-theme.manifest.json')
				return httpResponse({ json: async <T>() => theme as T });
			if (path === '/official-plugins/manifests/revision/test-plugin.manifest.json')
				return httpResponse({ json: async <T>() => tool as T });
			if (path === '/custom.json') return httpResponse({ text: async () => colors });
			if (path === '/test.js') return httpResponse({ text: async () => SAMPLE_BUNDLE });
			throw new Error(`Unexpected URL ${url}`);
		});
		const profile = {
			profileId: 'custom',
			name: 'Custom',
			defaultTheme: { pluginId: theme.id, themeId: 'custom-default' },
			preinstall: [{ id: theme.id }, { id: tool.id, config: { answer: 42 } }]
		};
		const service = createService(engine);
		if (prepare) await service.prepareProfile(profile);
		return { engine, env, httpRequest, profile, service, theme, tool, colors };
	}
	it.each(['newer deployment', 'missing manifest'])(
		'restores the matching default theme from the versioned market after a bundled %s',
		async (failure) => {
			const { engine, service, profile, httpRequest, theme } = await setupProfile(false);
			const request = httpRequest.getMockImplementation()!;
			const market = 'https://ue-dnd.github.io/Chronos/plugins/releases/0.4.1/';
			httpRequest.mockImplementation(async (url, options) => {
				if (url === `${market}catalog.json`)
					return httpResponse({
						json: async <T>() =>
							({
								version: 1,
								manifests: ['./manifests/revision/custom-theme.manifest.json']
							}) as T
					});
				if (url === `${market}manifests/revision/custom-theme.manifest.json`)
					return httpResponse({ json: async <T>() => theme as T });
				if (url === '/official-plugins/manifests/revision/custom-theme.manifest.json')
					return failure === 'missing manifest'
						? httpResponse({ ok: false, status: 404 })
						: httpResponse({ json: async <T>() => ({ ...theme, version: '0.4.2' }) as T });
				return request(url, options);
			});

			await service.prepareProfile(profile);

			expect(engine.defaultThemeId).toBe('custom-default');
			expect(service.getInstalled(theme.id)).toMatchObject({
				manifest: { version: '0.4.1' },
				manifestUrl: `${market}manifests/revision/custom-theme.manifest.json`,
				origin: { kind: 'profile', profileId: profile.profileId }
			});
			service.dispose();
			engine.dispose();
		}
	);

	it('rejects mismatched versions from the recovery market without changing installed data', async () => {
		const { engine, service, profile, httpRequest, theme } = await setupProfile();
		const original = service.getInstalled(theme.id);
		service.dispose();
		const market = 'https://ue-dnd.github.io/Chronos/plugins/releases/0.4.0/';
		const request = httpRequest.getMockImplementation()!;
		httpRequest.mockImplementation(async (url, options) => {
			if (url === `${market}catalog.json`)
				return httpResponse({
					json: async <T>() =>
						({
							version: 1,
							manifests: ['./manifests/revision/custom-theme.manifest.json']
						}) as T
				});
			if (url === `${market}manifests/revision/custom-theme.manifest.json`)
				return httpResponse({ json: async <T>() => theme as T });
			return request(url, options);
		});
		const restarted = createService(engine, '0.4.0');

		await expect(restarted.prepareProfile(profile)).rejects.toThrow(
			'Official plugin version must match host 0.4.0'
		);
		expect(httpRequest).toHaveBeenCalledWith(`${market}catalog.json`, expect.anything());
		expect(restarted.getInstalled(theme.id)).toEqual(original);
		expect(restarted.isPluginActive(theme.id)).toBe(false);
		restarted.dispose();
		engine.dispose();
	});

	it('retries a previously failed preinstall when recovery is requested again', async () => {
		const { httpRequest, service, tool } = await setupProfile();
		httpRequest.mockRejectedValueOnce(new Error('temporary catalog failure'));

		await service.retryPreinstall();
		expect(service.listFailures().has(tool.id)).toBe(true);

		await service.retryPreinstall();

		expect(service.listFailures().has(tool.id)).toBe(false);
		expect(service.getInstalled(tool.id)).toBeDefined();
	});

	it('keeps the default theme selected throughout asset replacement', async () => {
		const { engine, service, theme } = await setupProfile();
		const changes: (string | null)[] = [];
		const subscription = engine.events.on('theme:changed', ({ themeId }) => {
			changes.push(themeId);
		});
		await service.install(theme, undefined, { system: true, silent: true });
		expect(changes.length).toBeGreaterThan(0);
		expect(changes).not.toContain(null);
		subscription.dispose();
		service.dispose();
		engine.dispose();
	});

	it('hot updates a JSON default to ESM and restores either format after failure', async () => {
		const { engine, service, theme, colors } = await setupProfile();
		const snapshot = JSON.parse(colors);
		const code = `export default {
			id: 'custom-theme', name: () => 'Custom', version: '1',
			apply(ctx) { ctx.registerSlot('theme.definition', {
				id: 'custom-default', name: 'Custom',
				workbenchColors: ${JSON.stringify({
					light: snapshot.variants.light.colors,
					dark: snapshot.variants.dark.colors
				})}
			}); }
		};`;
		const update = {
			id: theme.id,
			manifest: { ...theme, bundleUrl: '/hot-theme.js' },
			code,
			colorsJson: colors,
			cssCode: null,
			iconThemeJson: null
		};
		const original = service.getInstalled(theme.id);
		const selections: (string | null)[] = [];
		engine.on('theme:changed', ({ themeId }) => {
			selections.push(themeId);
		});
		await expect(
			service.applyHotUpdate({ ...update, code: code.replace("'custom-default'", "'wrong'") })
		).rejects.toThrow('ESM theme must register');
		expect(service.getInstalled(theme.id)).toEqual(original);
		expect(engine.themes.isSelectable('custom-default')).toBe(true);
		expect(engine.themes.isSelectable('wrong')).toBe(false);
		await service.applyHotUpdate(update);
		expect(engine.isPluginLoaded(theme.id)).toBe(true);
		const first = engine.themes.getTheme('custom-default');
		await service.applyHotUpdate(update);
		expect(engine.themes.getTheme('custom-default')).not.toBe(first);
		await expect(
			service.applyHotUpdate({ ...update, code: code.replace("'custom-default'", "'wrong'") })
		).rejects.toThrow('ESM theme must register');
		expect(engine.isPluginLoaded(theme.id)).toBe(true);
		expect(engine.themes.isSelectable('wrong')).toBe(false);
		expect(engine.defaultThemeId).toBe('custom-default');
		expect(engine.state.activeThemeId).toBe('custom-default');
		expect(selections).not.toContain(null);
		await expect(engine.unloadPlugin(theme.id)).rejects.toThrow('cannot be removed');
		service.dispose();
		engine.dispose();
	});

	it('boots a non-M3 default first and shares records with market management', async () => {
		const { engine, service } = await setupProfile();
		expect(engine.state.activeThemeId).toBe('custom-default');
		expect(service.listInstalled()).toHaveLength(1);
		await service.init();
		expect(service.listInstalled()).toHaveLength(2);
		expect(service.getInstalled('test-plugin')?.origin).toEqual({
			kind: 'profile',
			profileId: 'custom'
		});
		expect(engine.getPluginContext('test-plugin').config.answer).toBe(42);
		await expect(service.uninstall('custom-theme')).rejects.toThrow('required');
		service.dispose();
		engine.dispose();
	});
	it('restores required installs and configuration, and releases plugins removed from the profile', async () => {
		const { engine, service, profile, tool } = await setupProfile();
		await service.init();
		await expect(service.uninstall(tool.id)).rejects.toThrow('required');
		const store = new OfficialPluginInstalledStore(engine);
		await store.load();
		await store.upsert({
			...service.getInstalled(tool.id)!,
			origin: { kind: 'user' }
		});
		await engine.storage.setPluginData(tool.id, '__config__', { answer: 99 });
		service.dispose();
		const second = createService(engine);
		await second.prepareProfile({
			...profile,
			preinstall: [{ id: 'custom-theme' }, { id: tool.id, config: { answer: 0 } }]
		});
		await second.init();
		expect(second.getInstalled(tool.id)).toBeDefined();
		expect(second.isPreinstalledPlugin(tool.id)).toBe(true);
		expect(second.getInstalled(tool.id)?.origin).toEqual({ kind: 'user' });
		await expect(second.uninstall(tool.id)).rejects.toThrow('required');
		expect(second.getInstalled(tool.id)?.initialConfig).toEqual({ answer: 42 });
		expect(engine.getPluginContext(tool.id).config.answer).toBe(99);
		await second.prepareProfile({ ...profile, preinstall: [{ id: 'custom-theme' }] });
		expect(second.isPreinstalledPlugin(tool.id)).toBe(false);
		await second.uninstall(tool.id);
		second.dispose();
		const third = createService(engine);
		await third.prepareProfile(profile);
		await third.init();
		expect(third.getInstalled(tool.id)).toBeDefined();
		const state = await engine.storage.getPluginData<{ removed: string[] }>(
			OFFICIAL_PLUGINS_PLUGIN_ID,
			INSTALLED_STORAGE_KEY
		);
		expect(state?.removed).not.toContain(tool.id);
		third.dispose();
		engine.dispose();
	});
	it('rejects stale default cache and preserves it when the bundled replacement is unavailable', async () => {
		const { engine, service, profile, httpRequest, theme } = await setupProfile();
		const original = service.getInstalled(theme.id);
		service.dispose();
		httpRequest.mockRejectedValue(new Error('offline'));
		const restarted = createService(engine, '0.4.2');
		await expect(restarted.prepareProfile(profile)).rejects.toThrow('offline');
		expect(restarted.isPluginActive(theme.id)).toBe(false);
		expect(restarted.getInstalled(theme.id)).toEqual(original);
		restarted.dispose();
		engine.dispose();
	});

	it('overrides an old user removal for a newly required default provider', async () => {
		const { engine, service, profile, theme } = await setupProfile();
		service.dispose();
		await engine.storage.setPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY, {
			records: [],
			removed: [theme.id],
			revision: 0,
			generation: '',
			seeded: true
		});
		const next = createService(engine);
		await next.prepareProfile(profile);
		expect(next.getInstalled(theme.id)).toBeDefined();
		expect(engine.defaultThemeId).toBe('custom-default');
		next.dispose();
		engine.dispose();
	});

	it('rejects invalid static workbench colors before executing ESM theme bundle code', async () => {
		const { env } = createMockEnv();
		const engine = new ChronosEngine({ env });
		await engine.init();
		const invalidColors = JSON.stringify({
			id: 'invalid-theme',
			name: 'Invalid',
			variants: {
				light: { colors: { 'color.primary': 123 } },
				dark: { colors: { 'color.primary': '#654321' } }
			}
		});
		const esmCode = `export default {
			id: 'invalid-theme-plugin',
			name: () => 'Invalid',
			version: '1.0.0',
			apply() { globalThis.__CHRONOS_INVALID_STATIC_THEME_APPLIED = true; }
		};`;
		const manifest: PluginManifest = {
			id: 'invalid-theme-plugin',
			name: { en: 'Invalid Theme' },
			description: {},
			author: 'Test',
			version: '0.4.1',
			type: 'theme',
			bundleFormat: 'esm',
			themeId: 'invalid-theme',
			bundleUrl: '/invalid-theme.js',
			sha256: await env.runtime.sha256(esmCode),
			colorsUrl: '/invalid-colors.json',
			colorsSha256: await env.runtime.sha256(invalidColors)
		};
		const globalMarker = globalThis as { __CHRONOS_INVALID_STATIC_THEME_APPLIED?: boolean };
		delete globalMarker.__CHRONOS_INVALID_STATIC_THEME_APPLIED;
		const activator = new OfficialPluginRuntimeActivator(engine, () => undefined);
		try {
			await expect(
				activator.activate({
					manifest,
					code: esmCode,
					colorsJson: invalidColors,
					installedAt: 1,
					revision: 1,
					origin: { kind: 'user' }
				})
			).rejects.toThrow('Invalid workbench colors');
			expect(globalMarker.__CHRONOS_INVALID_STATIC_THEME_APPLIED).toBeUndefined();
		} finally {
			delete globalMarker.__CHRONOS_INVALID_STATIC_THEME_APPLIED;
			engine.dispose();
		}
	});
});
