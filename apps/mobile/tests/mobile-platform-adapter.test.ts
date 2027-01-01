import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { CHRONOS_NATIVE_BRIDGE_KEY } from '@chronos/ui-kit';
import {
	createCapacitorNativeBridge,
	createMobilePlatformAdapter,
	initMobilePlatform,
	shareFileWithMobile
} from '../src/mobile-platform-adapter';

const mockApp = vi.hoisted(() => ({
	addListener: vi.fn(),
	getLaunchUrl: vi.fn(),
	exitApp: vi.fn()
}));

const mockUpdater = vi.hoisted(() => ({
	startUpdate: vi.fn().mockResolvedValue({ phase: 'downloading', percent: 0, canCancel: true }),
	getState: vi.fn().mockResolvedValue({ phase: 'idle', percent: null, canCancel: false }),
	takeEvents: vi.fn().mockResolvedValue({ events: [] })
}));

const mockPluginService = vi.hoisted(() => ({
	installationStore: { load: vi.fn().mockResolvedValue(undefined), prepared: undefined },
	prepareHostUpdate: vi.fn().mockResolvedValue('preparation-token'),
	cancelHostPreparation: vi.fn().mockResolvedValue(undefined)
}));

vi.mock('../../web/src/lib/services/app-engine', () => ({
	ensureEngineFullyReady: vi.fn().mockResolvedValue(undefined),
	getOfficialPluginService: () => mockPluginService
}));

const mockAppLauncher = vi.hoisted(() => ({ openUrl: vi.fn().mockResolvedValue(undefined) }));

const mockShare = vi.hoisted(() => ({
	share: vi.fn()
}));

const mockFilesystem = vi.hoisted(() => ({
	writeFile: vi.fn().mockResolvedValue({ uri: 'file:///cache/test.txt' })
}));

const mockCapacitorHttp = vi.hoisted(() => ({ request: vi.fn() }));
const mockCapacitorCookies = vi.hoisted(() => ({
	clearCookies: vi.fn().mockResolvedValue(undefined)
}));
const mockGeneratedRegistry = vi.hoisted(() => ({
	supports: vi.fn(
		(pluginId: string, action: string) => pluginId === 'source-cqut' && action === 'preview'
	),
	execute: vi.fn()
}));

const capacitorState = vi.hoisted(() => ({
	isNative: false,
	platform: 'web',
	isPluginAvailable: (_name: string) => true
}));

vi.mock('@capacitor/clipboard', () => ({
	Clipboard: {
		read: vi.fn().mockResolvedValue({ value: 'mocked clipboard text' }),
		write: vi.fn().mockResolvedValue(undefined)
	}
}));

vi.mock('@capacitor/core', () => ({
	registerPlugin: vi.fn(() => mockUpdater),
	CapacitorHttp: mockCapacitorHttp,
	CapacitorCookies: mockCapacitorCookies,
	Capacitor: {
		isNativePlatform: () => capacitorState.isNative,
		getPlatform: () => capacitorState.platform,
		isPluginAvailable: (name: string) => capacitorState.isPluginAvailable(name)
	}
}));

vi.mock('../../web/src/lib/boot/mobile-plugin-server-registry.generated', () => ({
	createGeneratedMobilePluginServerRegistry: vi.fn(() => mockGeneratedRegistry)
}));

vi.mock('@capacitor/haptics', () => ({
	Haptics: {
		impact: vi.fn(),
		vibrate: vi.fn(),
		notification: vi.fn(),
		selectionStart: vi.fn(),
		selectionChanged: vi.fn()
	},
	ImpactStyle: { Light: 'LIGHT', Medium: 'MEDIUM', Heavy: 'HEAVY' },
	NotificationType: { Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR' }
}));

vi.mock('@capacitor/status-bar', () => ({
	StatusBar: {
		setStyle: vi.fn(),
		setOverlaysWebView: vi.fn(),
		setBackgroundColor: vi.fn()
	},
	Style: { Dark: 'DARK', Light: 'LIGHT' }
}));

vi.mock('@capacitor/app', () => ({
	App: mockApp
}));

vi.mock('@capacitor/app-launcher', () => ({ AppLauncher: mockAppLauncher }));

vi.mock('@capacitor/splash-screen', () => ({
	SplashScreen: {
		hide: vi.fn()
	}
}));

vi.mock('@capacitor/share', () => ({
	Share: mockShare
}));

vi.mock('@capacitor/filesystem', () => ({
	Filesystem: mockFilesystem,
	Directory: { Cache: 'CACHE' },
	Encoding: { UTF8: 'utf8' }
}));

describe('mobile-platform-adapter', () => {
	let teardown: (() => void) | undefined;

	function cleanupPlatform() {
		teardown?.();
		teardown = undefined;
	}

	beforeEach(() => {
		vi.clearAllMocks();
		mockApp.addListener.mockReset().mockResolvedValue({ remove: vi.fn() });
		mockApp.getLaunchUrl.mockReset().mockResolvedValue(undefined);
		mockShare.share.mockReset().mockResolvedValue({});
		mockFilesystem.writeFile.mockReset().mockResolvedValue({ uri: 'file:///cache/test.txt' });
		capacitorState.isNative = false;
		capacitorState.platform = 'web';
		capacitorState.isPluginAvailable = () => true;
		vi.stubGlobal('window', {});
	});

	afterEach(async () => {
		cleanupPlatform();
		await Promise.resolve();
		vi.unstubAllGlobals();
	});

	describe('NativeHostBridge', () => {
		it('rejects unsupported capability explicitly instead of returning undefined', async () => {
			const bridge = createCapacitorNativeBridge();
			await expect(bridge.callNative('storage', 'getTimetable', {})).rejects.toThrow(
				'Unsupported native capability: "storage"'
			);
		});

		it('rejects unsupported haptic method explicitly', async () => {
			const bridge = createCapacitorNativeBridge();
			await expect(bridge.callNative('haptic', 'unknown', {})).rejects.toThrow(
				'Unsupported haptic method: "unknown"'
			);
		});
	});

	describe('wrapHttpService', () => {
		it('does not expose the native proxy outside Capacitor', () => {
			const adapter = createMobilePlatformAdapter();
			expect('wrapHttpService' in adapter).toBe(false);
		});

		it('wraps the campus proxy on iOS and keeps external package updates', () => {
			capacitorState.isNative = true;
			capacitorState.platform = 'ios';
			const adapter = createMobilePlatformAdapter();
			expect(adapter.platformType).toBe('ios');
			expect(typeof adapter.wrapHttpService).toBe('function');
			const innerHttp = {
				request: vi.fn(),
				supportsPluginServer: vi.fn().mockReturnValue(false)
			};
			const wrapped = adapter.wrapHttpService!(innerHttp);
			expect(wrapped.supportsPluginServer?.('source-cqut', 'preview')).toBe(true);
			expect(adapter.getUpdateAction?.().mode).toBe('external-ipa');
		});

		it('wraps inner http service with generated native capabilities on Android', () => {
			capacitorState.isNative = true;
			capacitorState.platform = 'android';
			const adapter = createMobilePlatformAdapter();
			expect(typeof adapter.wrapHttpService).toBe('function');

			const innerHttp = {
				request: vi.fn(),
				supportsPluginServer: vi.fn().mockReturnValue(false)
			};
			const wrapped = adapter.wrapHttpService!(innerHttp);

			expect(wrapped.supportsPluginServer?.('source-cqut', 'preview')).toBe(true);
			expect(wrapped.supportsPluginServer?.('source-cqut', 'other')).toBe(false);
			expect(mockGeneratedRegistry.supports).toHaveBeenCalledWith('source-cqut', 'preview');
		});
	});

	describe('lifecycle and listener cleanup', () => {
		it('injects bridge into window and cleans up on teardown', async () => {
			capacitorState.isNative = true;
			const handleRemove = vi.fn().mockResolvedValue(undefined);
			mockApp.addListener.mockResolvedValue({ remove: handleRemove });

			teardown = initMobilePlatform();
			expect(
				(window as unknown as Record<string, unknown>)[CHRONOS_NATIVE_BRIDGE_KEY]
			).toBeDefined();

			cleanupPlatform();
			expect(
				(window as unknown as Record<string, unknown>)[CHRONOS_NATIVE_BRIDGE_KEY]
			).toBeUndefined();
			await vi.waitFor(() => {
				expect(handleRemove).toHaveBeenCalled();
			});
		});

		it('handles race condition when teardown is called before addListener resolves', async () => {
			capacitorState.isNative = true;
			let resolveListener!: (val: { remove: () => Promise<void> }) => void;
			const listenerPromise = new Promise<{ remove: () => Promise<void> }>((resolve) => {
				resolveListener = resolve;
			});
			mockApp.addListener.mockReturnValue(listenerPromise);

			teardown = initMobilePlatform();
			// Teardown is called immediately before listener promise resolves
			cleanupPlatform();

			const handleRemove = vi.fn().mockResolvedValue(undefined);
			resolveListener({ remove: handleRemove });

			// Wait for the promise continuation
			await vi.waitFor(() => {
				expect(handleRemove).toHaveBeenCalled();
			});
		});

		it('invokes onSystemBack and exits app if returning exit', async () => {
			capacitorState.isNative = true;
			let backHandler: (() => void) | undefined;
			mockApp.addListener.mockImplementation((event: string, handler: () => void) => {
				if (event === 'backButton') backHandler = handler;
				return Promise.resolve({ remove: vi.fn() });
			});

			const onSystemBack = vi.fn().mockReturnValue('exit');
			teardown = initMobilePlatform({ onSystemBack });

			backHandler?.();
			expect(onSystemBack).toHaveBeenCalled();
			expect(mockApp.exitApp).toHaveBeenCalled();
		});

		it('dynamically attaches and detaches backButton listener via updateMobileBackState', async () => {
			capacitorState.isNative = true;
			const handleRemove = vi.fn().mockResolvedValue(undefined);
			mockApp.addListener.mockImplementation((event: string) => {
				if (event === 'backButton') return Promise.resolve({ remove: handleRemove });
				return Promise.resolve({ remove: vi.fn() });
			});

			const adapter = createMobilePlatformAdapter();
			teardown = adapter.init?.({ onSystemBack: vi.fn() });

			// Initial call in init attaches back listener
			expect(mockApp.addListener).toHaveBeenCalledWith('backButton', expect.any(Function));

			// Disable back handling (e.g. at root shell)
			adapter.updateBackState?.(false);
			await vi.waitFor(() => {
				expect(handleRemove).toHaveBeenCalled();
			});

			// Enable back handling (e.g. on secondary page)
			mockApp.addListener.mockClear();
			adapter.updateBackState?.(true);
			expect(mockApp.addListener).toHaveBeenCalledWith('backButton', expect.any(Function));

			cleanupPlatform();
		});

		it('delivers cold-start and subsequent deep links and invokes onAppResume', async () => {
			capacitorState.isNative = true;
			mockApp.getLaunchUrl.mockResolvedValue({ url: 'chronos://s#1.cold-start' });
			const handlers: Record<string, (ev: unknown) => void> = {};
			mockApp.addListener.mockImplementation((event: string, handler: (ev: unknown) => void) => {
				handlers[event] = handler;
				return Promise.resolve({ remove: vi.fn() });
			});

			const onDeepLink = vi.fn();
			const onAppResume = vi.fn();
			teardown = initMobilePlatform({ onDeepLink, onAppResume });
			await Promise.resolve();
			expect(onDeepLink).toHaveBeenNthCalledWith(1, new URL('chronos://s#1.cold-start'));

			handlers.appUrlOpen?.({ url: 'chronos://s#1.payload' });
			expect(onDeepLink).toHaveBeenNthCalledWith(2, new URL('chronos://s#1.payload'));

			handlers.appStateChange?.({ isActive: true });
			expect(onAppResume).toHaveBeenCalled();
		});

		it('ignores invalid deep-link URLs but propagates callback failures for valid events', async () => {
			capacitorState.isNative = true;
			const handlers: Record<string, (ev: unknown) => void> = {};
			mockApp.addListener.mockImplementation((event: string, handler: (ev: unknown) => void) => {
				handlers[event] = handler;
				return Promise.resolve({ remove: vi.fn() });
			});
			const error = new TypeError('navigation failed');
			const onDeepLink = vi.fn(() => {
				throw error;
			});
			teardown = initMobilePlatform({ onDeepLink });
			expect(() => handlers.appUrlOpen?.({ url: 'invalid url' })).not.toThrow();
			expect(onDeepLink).not.toHaveBeenCalled();
			expect(() => handlers.appUrlOpen?.({ url: 'chronos://s#payload' })).toThrow(error);
		});

		it('reports a cold-start deep-link callback failure', async () => {
			capacitorState.isNative = true;
			mockApp.getLaunchUrl.mockResolvedValue({ url: 'chronos://s#payload' });
			const error = new TypeError('navigation failed');
			const log = vi.spyOn(console, 'error').mockImplementation(() => {});
			try {
				teardown = initMobilePlatform({
					onDeepLink: () => {
						throw error;
					}
				});
				await vi.waitFor(() => expect(log).toHaveBeenCalledWith(expect.any(String), error));
			} finally {
				log.mockRestore();
			}
		});
	});

	describe('shareFileWithMobile', () => {
		it('returns shared when share succeeds', async () => {
			capacitorState.isNative = true;
			mockShare.share.mockResolvedValue({});

			const result = await shareFileWithMobile('test.txt', '中文课表', 'text/plain');
			expect(result).toEqual({ status: 'shared' });
			expect(mockFilesystem.writeFile).toHaveBeenCalledWith(
				expect.objectContaining({ path: 'test.txt', data: '中文课表', encoding: 'utf8' })
			);
		});

		it('writes binary files as Base64 without text encoding', async () => {
			capacitorState.isNative = true;
			mockShare.share.mockResolvedValue({});

			await shareFileWithMobile(
				'test.bin',
				new Uint8Array([0, 255, 42]),
				'application/octet-stream'
			);
			expect(mockFilesystem.writeFile).toHaveBeenCalledWith(
				expect.objectContaining({ path: 'test.bin', data: 'AP8q' })
			);
			expect(mockFilesystem.writeFile.mock.calls[0][0]).not.toHaveProperty('encoding');
		});

		it('returns canceled when user dismisses share dialog', async () => {
			capacitorState.isNative = true;
			mockShare.share.mockRejectedValue(new Error('Share canceled by user'));

			const result = await shareFileWithMobile('test.txt', 'hello', 'text/plain');
			expect(result).toEqual({ status: 'canceled' });
		});

		it('returns failed when unexpected error occurs', async () => {
			capacitorState.isNative = true;
			const err = new Error('Disk full');
			mockFilesystem.writeFile.mockRejectedValue(err);

			const result = await shareFileWithMobile('test.txt', 'hello', 'text/plain');
			expect(result).toEqual({ status: 'failed', error: err });
		});
	});

	describe('createMobilePlatformAdapter', () => {
		it('passes the complete APK descriptor to the native updater', async () => {
			capacitorState.isNative = true;
			capacitorState.platform = 'android';
			const action = createMobilePlatformAdapter().getUpdateAction?.();
			const release = { tagName: 'v1.1.3', name: '', body: '', publishedAt: '' };
			const androidUpdate = {
				host: {
					version: '1.1.3',
					buildId: 'a'.repeat(64),
					sourceCommit: 'b'.repeat(40),
					profileId: 'chronos-default',
					deploymentId: 'mobile',
					target: 'mobile' as const
				},
				release,
				packageId: 'org.uednd.chronos',
				signingCertificateSha256: 'c'.repeat(64),
				versionCode: 1001003,
				apkUrl:
					'https://github.com/UE-DND/Chronos/releases/download/v1.1.3/Chronos-default-1.1.3.apk',
				sha256: 'd'.repeat(64),
				sizeBytes: 1234,
				pluginCatalogUrl: 'https://ue-dnd.github.io/Chronos/plugins/releases/1.1.3/catalog.json'
			};
			await action?.applyUpdate({ ...release, androidUpdate });
			expect(action?.mode).toBe('native-apk');
			expect(action?.canApplyInApp).toBe(true);
			expect(mockPluginService.prepareHostUpdate).toHaveBeenCalledWith(
				expect.objectContaining({
					host: androidUpdate.host,
					pluginCatalogUrl: androidUpdate.pluginCatalogUrl
				}),
				expect.any(Function),
				expect.objectContaining({ signal: expect.any(AbortSignal) })
			);
			expect(mockUpdater.startUpdate).toHaveBeenCalledWith({
				update: androidUpdate,
				preparationToken: 'preparation-token'
			});
			expect(mockAppLauncher.openUrl).not.toHaveBeenCalled();
		});

		it('does not invent an update URL when release metadata omits one', async () => {
			capacitorState.isNative = true;
			capacitorState.platform = 'android';
			const adapter = createMobilePlatformAdapter();
			const action = adapter.getUpdateAction?.();

			await expect(
				action?.applyUpdate({
					tagName: 'v1.1.0',
					name: 'Chronos 1.1.0',
					publishedAt: '2026-09-25',
					body: ''
				})
			).rejects.toThrow('Android update descriptor unavailable');

			expect(mockAppLauncher.openUrl).not.toHaveBeenCalled();
		});
	});
});
