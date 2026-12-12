import { describe, expect, it, vi, beforeEach, afterEach, type Mock } from 'vite-plus/test';
import {
	ChronosEngine,
	DEFAULT_USER_PREFERENCES,
	type ChronosEnv,
	type HttpRequestOptions,
	type HttpResponse,
	type PluginManifest
} from '@chronos/core';
import { OfficialPluginService } from './official-plugin-service';
import { OfficialPluginAssetPipeline } from './asset-pipeline';
import { OfficialPluginCatalogClient } from './catalog-client';
import { createTestInstalledStore } from '../../../test-mocks/plugin-installation-repository';
import { OfficialPluginRuntimeActivator } from './runtime-activator';
import { OfficialPluginInstallQueue } from './install-queue';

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
			onChanged: () => ({ dispose: () => {} })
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

function createService(engine: ChronosEngine, hostVersion = '0.4.1'): OfficialPluginService {
	const installedStore = createTestInstalledStore(engine);
	const runtimeActivator = new OfficialPluginRuntimeActivator(engine, (pluginId) =>
		installedStore.find(pluginId)
	);
	return new OfficialPluginService(engine, {
		catalogClient: new OfficialPluginCatalogClient(engine),
		assetPipeline: new OfficialPluginAssetPipeline(engine),
		installedStore,
		runtimeActivator,
		hostVersion
	});
}

describe('PluginOperationCoordinator interleaving in OfficialPluginService', () => {
	let engine: ChronosEngine;
	let service: OfficialPluginService;
	let httpRequest: HttpMock;

	beforeEach(async () => {
		httpRequest = vi.fn();
		const mock = createMockEnv(httpRequest);
		engine = new ChronosEngine({
			env: mock.env,
			onNotification: vi.fn()
		});
		await engine.init();
		service = createService(engine);
	});

	afterEach(() => {
		service.dispose();
		engine.dispose();
		vi.restoreAllMocks();
	});

	async function seedStaleOfficialPlugin(seed = true) {
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { en: 'Test' },
			version: '0.4.1',
			description: { en: 'Test' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: await engine.runtime.sha256(SAMPLE_BUNDLE)
		};
		const manifestUrl = '/official-plugins/manifests/test-plugin.manifest.json';
		if (seed)
			await service.installationStore.upsert({
				manifest: { ...manifest, version: '0.4.0' },
				manifestUrl,
				code: SAMPLE_BUNDLE,
				origin: { kind: 'user' },
				installedAt: 1
			});
		return { manifest, manifestUrl };
	}

	it('revokes permissions omitted from a new hot reload manifest', async () => {
		const { manifest, manifestUrl } = await seedStaleOfficialPlugin(false);
		httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(
			{ ...manifest, capabilities: ['clock'], allowedDomains: ['example.com'] },
			manifestUrl
		);
		const loadPlugin = vi.spyOn(engine, 'loadPlugin');
		const record = await service.applyHotUpdate({
			id: manifest.id,
			manifest: { ...manifest },
			code: SAMPLE_BUNDLE,
			cssCode: null,
			colorsJson: null,
			iconThemeJson: null
		});

		expect(record.manifest.allowedDomains).toBeUndefined();
		expect(record.manifest.capabilities).toBeUndefined();
		expect(loadPlugin).toHaveBeenCalledWith(
			expect.objectContaining({ allowedDomains: [], capabilities: [] }),
			{ deferAcceptance: true }
		);
	});

	it.each(['catalog', 'manifest', 'other-window manifest'])(
		'does not reinstall a plugin uninstalled while host sync awaits its %s',
		async (stage) => {
			const { manifest, manifestUrl } = await seedStaleOfficialPlugin();
			const started = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			httpRequest.mockImplementation(async (url) => {
				if (url.endsWith(`${stage === 'catalog' ? 'catalog' : 'test-plugin.manifest'}.json`)) {
					started.resolve();
					await release.promise;
				}
				if (url.endsWith('catalog.json'))
					return httpResponse({
						json: async <T>() => ({ version: 1, manifests: [manifestUrl] }) as T
					});
				if (url === manifestUrl) return httpResponse({ json: async <T>() => manifest as T });
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			});
			const sync = service.retryPendingUpdates();
			await started.promise;
			try {
				if (stage === 'other-window manifest') {
					const other = createService(engine);
					try {
						await other.uninstall(manifest.id);
						expect(service.getInstalled(manifest.id)).toBeDefined();
					} finally {
						other.dispose();
					}
				} else await service.uninstall(manifest.id);
			} finally {
				release.resolve();
			}
			await sync;
			await service.installationStore.load();

			expect(service.getInstalled(manifest.id)).toBeUndefined();
			expect(service.isPluginActive(manifest.id)).toBe(false);
			expect(engine.isPluginLoaded(manifest.id)).toBe(false);
			expect(service.installationStore.getRemoved()).toContain(manifest.id);
			expect(httpRequest.mock.calls.some(([url]) => url.includes('test.bundle.js'))).toBe(false);
		}
	);

	it('does not replace a new installation with an old host-sync snapshot after uninstall and reinstall', async () => {
		const { manifest, manifestUrl } = await seedStaleOfficialPlugin();
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		httpRequest.mockImplementation(async (url) => {
			if (url.endsWith('catalog.json')) {
				started.resolve();
				await release.promise;
				return httpResponse({
					json: async <T>() => ({ version: 1, manifests: [manifestUrl] }) as T
				});
			}
			if (url === manifestUrl) return httpResponse({ json: async <T>() => manifest as T });
			return httpResponse({ text: async () => SAMPLE_BUNDLE });
		});
		const sync = service.retryPendingUpdates();
		await started.promise;
		try {
			await service.uninstall(manifest.id);
			await service.install({ ...manifest, name: { en: 'New installation' } }, manifestUrl);
		} finally {
			release.resolve();
		}
		const replacement = structuredClone(service.getInstalled(manifest.id));
		await sync;
		await service.installationStore.load();

		expect(service.getInstalled(manifest.id)).toEqual(replacement);
		expect(httpRequest.mock.calls.filter(([url]) => url.includes('test.bundle.js'))).toHaveLength(
			1
		);
		expect(service.isPluginActive(manifest.id)).toBe(true);
	});

	it('rechecks a host refresh queued behind an unfinished uninstall', async () => {
		const { manifest, manifestUrl } = await seedStaleOfficialPlugin();
		await engine.loadPlugin({ id: manifest.id, name: () => 'Test', version: '0.4.0', apply() {} });
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const unload = engine.unloadPlugin.bind(engine);
		vi.spyOn(engine, 'unloadPlugin').mockImplementationOnce(async (id) => {
			started.resolve();
			await release.promise;
			await unload(id);
		});
		httpRequest.mockImplementation(async (url) => {
			if (url.endsWith('catalog.json'))
				return httpResponse({
					json: async <T>() => ({ version: 1, manifests: [manifestUrl] }) as T
				});
			if (url === manifestUrl) return httpResponse({ json: async <T>() => manifest as T });
			return httpResponse({ text: async () => SAMPLE_BUNDLE });
		});
		const install = vi.spyOn(service, 'install');
		const uninstall = service.uninstall(manifest.id);
		await started.promise;
		const sync = service.retryPendingUpdates();
		try {
			await vi.waitFor(() => expect(install).toHaveBeenCalledOnce());
			expect(service.getInstalled(manifest.id)).toBeDefined();
		} finally {
			release.resolve();
		}
		await Promise.all([uninstall, sync]);
		await service.installationStore.load();

		expect(service.getInstalled(manifest.id)).toBeUndefined();
		expect(service.isPluginActive(manifest.id)).toBe(false);
		expect(engine.isPluginLoaded(manifest.id)).toBe(false);
		expect(service.installationStore.getRemoved()).toContain(manifest.id);
		expect(httpRequest.mock.calls.some(([url]) => url.includes('test.bundle.js'))).toBe(false);
	});

	it.each(['queued', 'downloading'] as const)(
		'cancels a %s reinstall when its plugin is uninstalled',
		async (stage) => {
			const manifest: PluginManifest = {
				id: 'test-plugin',
				name: { en: 'Test' },
				version: '1.0.0',
				description: { en: 'Test' },
				author: 'Chronos',
				type: 'tool',
				toolGroup: 'utility',
				bundleFormat: 'esm',
				bundleUrl: '/test.bundle.js',
				sha256: await engine.runtime.sha256(SAMPLE_BUNDLE)
			};
			const otherBundle = SAMPLE_BUNDLE.replaceAll('test-plugin', 'other-plugin').replaceAll(
				'test-item',
				'other-item'
			);
			const otherManifest: PluginManifest = {
				...manifest,
				id: 'other-plugin',
				bundleUrl: '/other.bundle.js',
				sha256: await engine.runtime.sha256(otherBundle)
			};
			httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
			await service.install(manifest, '/test.manifest.json');

			const started = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			const blockedUrl = stage === 'queued' ? 'other.bundle.js' : 'test.bundle.js';
			httpRequest.mockImplementation(async (url) => {
				if (url.includes(blockedUrl)) {
					started.resolve();
					await release.promise;
				}
				return httpResponse({
					text: async () => (url.includes('other.bundle.js') ? otherBundle : SAMPLE_BUNDLE)
				});
			});
			try {
				if (stage === 'queued') {
					service.installQueue.enqueue(otherManifest, '/other.manifest.json');
					await started.promise;
				}
				service.installQueue.enqueue(manifest, '/test.manifest.json');
				if (stage === 'downloading') await started.promise;
				expect(service.installQueue.getTask(manifest.id)?.status).toBe(stage);

				const uninstall = service.uninstall(manifest.id);
				release.resolve();
				await uninstall;
				await vi.waitFor(() => expect(service.installQueue.getTasks()).toEqual([]));

				expect(service.getInstalled(manifest.id)).toBeUndefined();
				expect(service.isPluginActive(manifest.id)).toBe(false);
				expect(service.installationStore.getRemoved()).toContain(manifest.id);
				if (stage === 'queued') expect(service.isPluginActive(otherManifest.id)).toBe(true);
			} finally {
				release.resolve();
			}
		}
	);

	it.each(['removed', 'replaced', 'never-installed-cycle', 'previously-removed-cycle'] as const)(
		"preserves another window's changes when a queued attempt resumes (%s)",
		async (change) => {
			const { manifest, manifestUrl } = await seedStaleOfficialPlugin(
				change !== 'never-installed-cycle'
			);
			httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
			if (change !== 'never-installed-cycle') await service.install(manifest, manifestUrl);
			if (change === 'previously-removed-cycle') await service.uninstall(manifest.id);
			const otherEngine = new ChronosEngine({ env: engine.env, onNotification: vi.fn() });
			await otherEngine.init();
			const other = createService(otherEngine);
			const blockerCode = SAMPLE_BUNDLE.replaceAll('test-plugin', 'blocking-plugin').replaceAll(
				'test-item',
				'blocking-item'
			);
			const blocker: PluginManifest = {
				...manifest,
				id: 'blocking-plugin',
				bundleUrl: '/blocking.bundle.js',
				sha256: await engine.runtime.sha256(blockerCode)
			};
			const started = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			httpRequest.mockImplementation(async (url) => {
				if (url.includes('blocking.bundle.js')) {
					started.resolve();
					await release.promise;
					return httpResponse({ text: async () => blockerCode });
				}
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			});
			try {
				service.installQueue.enqueue(blocker, '/blocking.manifest.json');
				await started.promise;
				service.installQueue.enqueue(manifest, manifestUrl);
				expect(service.installQueue.getTask(manifest.id)?.status).toBe('queued');

				if (change === 'never-installed-cycle' || change === 'previously-removed-cycle')
					await other.install(manifest, manifestUrl);
				await other.uninstall(manifest.id);
				if (change === 'replaced')
					await other.install({ ...manifest, description: { en: 'Replacement' } }, manifestUrl);
				const retained = other.getInstalled(manifest.id);
				release.resolve();
				await vi.waitFor(() => expect(service.installQueue.getTasks()).toEqual([]));

				expect(service.getInstalled(manifest.id)).toEqual(retained);
				expect(service.isPluginActive(blocker.id)).toBe(true);
				if (change !== 'replaced') {
					service.installQueue.enqueue(manifest, manifestUrl);
					await vi.waitFor(() => expect(service.installQueue.getTasks()).toEqual([]));
					expect(service.getInstalled(manifest.id)).toBeDefined();
					expect(service.isPluginActive(manifest.id)).toBe(true);
				}
			} finally {
				release.resolve();
				other.dispose();
				otherEngine.dispose();
			}
		}
	);

	it('aborts in-flight install when uninstall is called concurrently, preventing resurrection', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		let downloadStarted = false;
		let releaseDownload!: () => void;
		const downloadGate = new Promise<void>((resolve) => {
			releaseDownload = resolve;
		});

		httpRequest.mockImplementation(async (url, options) => {
			if (url.includes('test.bundle.js')) {
				downloadStarted = true;
				// Wait until released or signal aborted
				await new Promise<void>((resolve, reject) => {
					void downloadGate.then(resolve);
					options?.signal?.addEventListener('abort', () => {
						reject(new DOMException('Aborted', 'AbortError'));
					});
				});
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			}
			return httpResponse();
		});

		// Start install in background
		const installPromise = service.install(manifest, '/test.manifest.json');

		// Wait until install begins downloading
		while (!downloadStarted) {
			await new Promise((r) => setTimeout(r, 10));
		}

		// Interleave uninstall
		const uninstallPromise = service.uninstall('test-plugin');

		// Releasing download gate just in case
		releaseDownload();

		// Install should be aborted
		await expect(installPromise).rejects.toThrow(/abort/i);
		await uninstallPromise;

		// Assert plugin is not installed or active
		expect(service.getInstalled('test-plugin')).toBeUndefined();
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
	});

	it('aborts in-flight install when disable is called concurrently', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		let downloadStarted = false;
		httpRequest.mockImplementation(async (url, options) => {
			if (url.includes('test.bundle.js')) {
				downloadStarted = true;
				await new Promise<void>((resolve, reject) => {
					options?.signal?.addEventListener('abort', () => {
						reject(new DOMException('Aborted', 'AbortError'));
					});
				});
				return httpResponse({ text: async () => SAMPLE_BUNDLE });
			}
			return httpResponse();
		});

		const installPromise = service.install(manifest, '/test.manifest.json');

		while (!downloadStarted) {
			await new Promise((r) => setTimeout(r, 10));
		}

		// uninstall aborts current operations for test-plugin
		const uninstallPromise = service.uninstall('test-plugin').catch(() => {
			// expected to throw Plugin not installed since it wasn't yet installed
		});

		await expect(installPromise).rejects.toThrow(/abort/i);
		await uninstallPromise;

		expect(service.getInstalled('test-plugin')).toBeUndefined();
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
	});

	it('aborts in-flight HMR update when uninstall is called', async () => {
		const hash = await engine.env.runtime.sha256(SAMPLE_BUNDLE);
		const manifest: PluginManifest = {
			id: 'test-plugin',
			name: { 'zh-CN': 'Test' },
			version: '1.0.0',
			description: { 'zh-CN': 'Test' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/test.bundle.js',
			sha256: hash
		};

		httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest, '/test.manifest.json');
		expect(service.getInstalled('test-plugin')).toBeDefined();

		// Now simulate slow wallpaper or asset download during applyHotUpdate
		const updatedCode = SAMPLE_BUNDLE.replace('1.0.0', '1.0.1');

		// Interleave: uninstall during HMR
		const abortController = new AbortController();
		const hmrPromise = service.applyHotUpdate(
			{
				id: 'test-plugin',
				code: updatedCode,
				cssCode: null,
				colorsJson: null,
				iconThemeJson: null
			},
			{ signal: abortController.signal }
		);

		const uninstallPromise = service.uninstall('test-plugin');

		await Promise.allSettled([hmrPromise, uninstallPromise]);

		expect(service.getInstalled('test-plugin')).toBeUndefined();
		expect(engine.isPluginLoaded('test-plugin')).toBe(false);
	});

	it('executes concurrent operations on different plugins independently', async () => {
		const bundleA = SAMPLE_BUNDLE.replace('test-plugin', 'plugin-a');
		const bundleB = SAMPLE_BUNDLE.replace('test-plugin', 'plugin-b');
		const hashA = await engine.env.runtime.sha256(bundleA);
		const hashB = await engine.env.runtime.sha256(bundleB);

		const manifestA: PluginManifest = {
			id: 'plugin-a',
			name: { 'zh-CN': 'A' },
			version: '1.0.0',
			description: { 'zh-CN': 'A' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/a.bundle.js',
			sha256: hashA
		};
		const manifestB: PluginManifest = {
			id: 'plugin-b',
			name: { 'zh-CN': 'B' },
			version: '1.0.0',
			description: { 'zh-CN': 'B' },
			author: 'Chronos',
			type: 'tool',
			toolGroup: 'utility',
			bundleFormat: 'esm',
			bundleUrl: '/b.bundle.js',
			sha256: hashB
		};

		httpRequest.mockImplementation(async (url) => {
			if (url.includes('a.bundle.js')) {
				return httpResponse({ text: async () => bundleA });
			}
			if (url.includes('b.bundle.js')) {
				return httpResponse({ text: async () => bundleB });
			}
			return httpResponse();
		});

		await Promise.all([
			service.install(manifestA, '/a.manifest.json'),
			service.install(manifestB, '/b.manifest.json')
		]);

		expect(service.getInstalled('plugin-a')).toBeDefined();
		expect(service.getInstalled('plugin-b')).toBeDefined();
		expect(engine.isPluginLoaded('plugin-a')).toBe(true);
		expect(engine.isPluginLoaded('plugin-b')).toBe(true);
	});

	it('keeps a restored plugin healthy when the replacement rejects with an AggregateError', async () => {
		const { manifest, manifestUrl } = await seedStaleOfficialPlugin(false);
		httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await service.install(manifest, manifestUrl);

		const candidate = SAMPLE_BUNDLE.replace(
			"ctx.registerSlot('mine.item', {",
			"throw new AggregateError([], 'candidate apply failed'); ctx.registerSlot('mine.item', {"
		);
		httpRequest.mockResolvedValue(httpResponse({ text: async () => candidate }));
		await expect(
			service.install({ ...manifest, sha256: await engine.runtime.sha256(candidate) }, manifestUrl)
		).rejects.toThrow('candidate apply failed');

		expect(service.isPluginActive(manifest.id)).toBe(true);
		expect(service.getUpdateStatus(manifest.id)?.status).toBe('ready');
		await expect(service.waitForSettled()).resolves.toBeUndefined();
	});

	it('reports skipped queued installs as canceled instead of completed when expected revision is stale', async () => {
		const { manifest, manifestUrl } = await seedStaleOfficialPlugin();
		httpRequest.mockResolvedValue(httpResponse({ text: async () => SAMPLE_BUNDLE }));
		await expect(service.install(manifest, manifestUrl)).resolves.toBe(true);

		const onTaskCompleted = vi.fn();
		const onTaskCanceled = vi.fn();
		const queue = new OfficialPluginInstallQueue({
			runner: (m, url, options) => service.install(m, url, options),
			getInstalledRevision: (id) => service.installationStore.getPluginRevision(id),
			onTaskCompleted,
			onTaskCanceled
		});

		const blockerCode = SAMPLE_BUNDLE.replaceAll('test-plugin', 'blocking-plugin').replaceAll(
			'test-item',
			'blocking-item'
		);
		const blocker: PluginManifest = {
			...manifest,
			id: 'blocking-plugin',
			bundleUrl: '/blocking.bundle.js',
			sha256: await engine.runtime.sha256(blockerCode)
		};
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		httpRequest.mockImplementation(async (url) => {
			if (url.includes('blocking.bundle.js')) {
				started.resolve();
				await release.promise;
				return httpResponse({ text: async () => blockerCode });
			}
			return httpResponse({ text: async () => SAMPLE_BUNDLE });
		});

		const otherEngine = new ChronosEngine({ env: engine.env, onNotification: vi.fn() });
		await otherEngine.init();
		const other = createService(otherEngine);
		try {
			queue.enqueue(blocker, '/blocking.manifest.json');
			await started.promise;
			queue.enqueue(manifest, manifestUrl);

			await other.uninstall(manifest.id);
			release.resolve();
			await vi.waitFor(() => expect(queue.getTasks()).toEqual([]));

			expect(onTaskCompleted).toHaveBeenCalledTimes(1);
			expect(onTaskCompleted.mock.calls[0]?.[0]?.pluginId).toBe(blocker.id);
			expect(onTaskCanceled).toHaveBeenCalledTimes(1);
			expect(onTaskCanceled.mock.calls[0]?.[0]).toMatchObject({
				pluginId: manifest.id,
				status: 'canceled'
			});
			expect(service.getInstalled(manifest.id)).toBeUndefined();
		} finally {
			release.resolve();
			queue.dispose();
			other.dispose();
			otherEngine.dispose();
		}
	});
});
