import { createAndroidUpdateAction, flushAndroidUpdateEvents } from './android-updater';
import { createIosUpdateAction } from './ios-updater';
import { createAndroidClassNotifications } from './class-notifications';
import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Clipboard } from '@capacitor/clipboard';
import type { PluginListenerHandle } from '@capacitor/core';
import type { IHttpService } from '@chronos/core';
import { MobilePluginHttpAdapter } from './http/mobile-plugin-http-adapter';
import { CapacitorHttpSessionService } from './http/capacitor-http-session';
import { createGeneratedMobilePluginServerRegistry } from '../../web/src/lib/boot/mobile-plugin-server-registry.generated';
import type {
	NativeHostBridge,
	NativeHostCapability,
	NativeHapticImpactStyle,
	NativeHapticNotificationType,
	PlatformType,
	TodayWidgetSnapshot
} from '@chronos/core';
import { CHRONOS_NATIVE_BRIDGE_KEY } from '@chronos/ui-kit/haptic/haptic';
import type {
	HostPlatformAdapter,
	HostPlatformInitCallbacks,
	NativeShareResult,
	PlatformUpdateAction
} from '../../web/src/lib/platform/host-platform';

function readInstallationIdentity<T>() {
	return registerPlugin<{ getIdentity(): Promise<T> }>('ChronosInstallation').getIdentity();
}

export function readAndroidInstallationIdentity() {
	return readInstallationIdentity<{
		packageId: string;
		version: string;
		versionCode: number;
		signingCertificateSha256: string;
	}>();
}

async function updateAndroidTodayWidgetSnapshot(snapshot: TodayWidgetSnapshot): Promise<void> {
	const widget = registerPlugin<{
		updateSnapshot(options: { snapshot: TodayWidgetSnapshot }): Promise<void>;
	}>('ChronosWidget');
	await widget.updateSnapshot({ snapshot });
}

export function isCapacitorNative(): boolean {
	return typeof window !== 'undefined' && Capacitor.isNativePlatform();
}

export function readIosInstallationIdentity() {
	return readInstallationIdentity<{
		bundleId: string;
		version: string;
		build: string;
		osVersion: string;
	}>();
}

export function resolvePlatformType(): PlatformType {
	if (!isCapacitorNative()) return 'web';
	const platform = Capacitor.getPlatform();
	if (platform === 'android') return 'android';
	if (platform === 'ios') return 'ios';
	return 'web';
}

const IMPACT_STYLE_MAP: Record<NativeHapticImpactStyle, ImpactStyle> = {
	light: ImpactStyle.Light,
	medium: ImpactStyle.Medium,
	heavy: ImpactStyle.Heavy
};

const NOTIFICATION_TYPE_MAP: Record<NativeHapticNotificationType, NotificationType> = {
	success: NotificationType.Success,
	warning: NotificationType.Warning,
	error: NotificationType.Error
};

async function handleHapticCall(method: string, params?: unknown): Promise<void> {
	if (!Capacitor.isPluginAvailable('Haptics')) return;

	if (method === 'impact') {
		const style = (params as { style?: NativeHapticImpactStyle })?.style ?? 'medium';
		await Haptics.impact({ style: IMPACT_STYLE_MAP[style] ?? ImpactStyle.Medium });
	} else if (method === 'vibrate') {
		const duration = (params as { duration?: number })?.duration ?? 12;
		await Haptics.vibrate({ duration });
	} else if (method === 'notification') {
		const type = (params as { type?: NativeHapticNotificationType })?.type ?? 'success';
		await Haptics.notification({ type: NOTIFICATION_TYPE_MAP[type] ?? NotificationType.Success });
	} else if (method === 'selection') {
		await Haptics.selectionStart();
		await Haptics.selectionChanged();
	} else {
		throw new Error(`Unsupported haptic method: "${method}"`);
	}
}

async function handleClipboardCall(method: string, params?: unknown): Promise<unknown> {
	if (!Capacitor.isPluginAvailable('Clipboard')) {
		throw new Error('Clipboard plugin not available');
	}

	if (method === 'readText') {
		return (await Clipboard.read()).value;
	}
	if (method === 'writeText') {
		const text = (params as { text?: string })?.text ?? '';
		await Clipboard.write({ string: text });
		return undefined;
	}
	throw new Error(`Unsupported clipboard method: "${method}"`);
}

export function createCapacitorNativeBridge(): NativeHostBridge {
	return {
		async callNative<T = unknown, R = unknown>(
			capability: NativeHostCapability,
			method: string,
			params?: T
		): Promise<R> {
			if (capability === 'haptic') {
				await handleHapticCall(method, params);
				return undefined as R;
			}
			if (capability === 'clipboard') {
				return (await handleClipboardCall(method, params)) as R;
			}
			throw new Error(`Unsupported native capability: "${capability}" (method: "${method}")`);
		}
	};
}

export async function shareFileWithMobile(
	filename: string,
	content: string | Uint8Array,
	_mimeType: string
): Promise<NativeShareResult> {
	if (!isCapacitorNative() || !Capacitor.isPluginAvailable('Share')) {
		return { status: 'failed', error: new Error('Share plugin not available') };
	}
	try {
		const isText = typeof content === 'string';
		const fileResult = await Filesystem.writeFile({
			path: filename,
			data: isText
				? content
				: btoa(Array.from(content, (byte) => String.fromCharCode(byte)).join('')),
			directory: Directory.Cache,
			...(isText ? { encoding: Encoding.UTF8 } : {})
		});

		await Share.share({
			title: filename,
			url: fileResult.uri,
			dialogTitle: filename
		});

		return { status: 'shared' };
	} catch (error: unknown) {
		const message =
			error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
		if (message.includes('cancel') || message.includes('abort') || message.includes('dismiss')) {
			return { status: 'canceled' };
		}
		return { status: 'failed', error };
	}
}

export function createMobilePlatformAdapter(): HostPlatformAdapter {
	const isNative = isCapacitorNative();
	const platformType = resolvePlatformType();
	let splashDismissed = false;

	let canGoBack = false;
	let backReady = false;

	function toggleBack(enabled: boolean): void {
		void App.toggleBackButtonHandler({ enabled }).catch((error) =>
			console.error('[mobile] Could not update Android back handling', error)
		);
	}

	function init(callbacks?: HostPlatformInitCallbacks): () => void {
		if (!isNative) return () => {};
		const android = platformType === 'android';
		if (android) void flushAndroidUpdateEvents().catch(() => {});

		const bridge = createCapacitorNativeBridge();
		(window as unknown as Record<string, unknown>)[CHRONOS_NATIVE_BRIDGE_KEY] = bridge;
		void navigator.storage?.persist?.().catch(() => {});

		let disposed = false;
		const handles: PluginListenerHandle[] = [];

		async function track(listener: Promise<PluginListenerHandle>): Promise<boolean> {
			const handle = await listener;
			if (disposed) {
				await handle.remove();
				return false;
			}
			handles.push(handle);
			return true;
		}

		if (Capacitor.isPluginAvailable('App')) {
			const onBack = callbacks?.onSystemBack;
			if (android && onBack) {
				const listener = App.addListener('backButton', () => {
					if (!disposed && canGoBack && onBack() === 'exit') {
						void App.exitApp().catch(console.error);
					}
				});
				void track(listener)
					.then((attached) => {
						if (!attached || disposed) return;
						backReady = true;
						if (canGoBack) toggleBack(true);
					})
					.catch(console.error);
			}

			const onDeepLink = callbacks?.onDeepLink;
			if (onDeepLink) {
				// Capacitor 9 queues cold-start URLs on both platforms until the first listener.
				void track(
					App.addListener('appUrlOpen', ({ url }) => {
						if (disposed) return;
						let link: URL;
						try {
							link = new URL(url);
						} catch (error) {
							if (error instanceof TypeError) return;
							throw error;
						}
						onDeepLink(link);
					})
				).catch(console.error);
			}

			const onResume = callbacks?.onAppResume;
			if (onResume) {
				void track(
					App.addListener('appStateChange', ({ isActive }) => {
						if (disposed || !isActive) return;
						onResume();
						if (android) void flushAndroidUpdateEvents().catch(() => {});
					})
				).catch(console.error);
			}
		}

		return () => {
			disposed = true;
			if (backReady && canGoBack) toggleBack(false);
			backReady = false;
			canGoBack = false;
			for (const handle of handles) void handle.remove().catch(console.error);
			Reflect.deleteProperty(window, CHRONOS_NATIVE_BRIDGE_KEY);
		};
	}

	return {
		id: 'mobile',
		isNative,
		platformType,
		supportsPwaInstall: false,
		shouldShowInstallGuide: false,
		classNotifications: platformType === 'android' ? createAndroidClassNotifications() : undefined,
		init,
		syncTheme(isDark: boolean) {
			if (!isNative) return;
			void SystemBars.setStyle({
				style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light
			}).catch((error) => console.error('[mobile] Failed to update system bars', error));
		},
		hideBootSplash() {
			if (!isNative || splashDismissed) return;
			splashDismissed = true;
			void SplashScreen.hide().catch((error) =>
				console.error('[mobile] Failed to hide splash screen', error)
			);
		},
		updateBackState(enabled) {
			if (enabled === canGoBack) return;
			canGoBack = enabled;
			if (backReady) toggleBack(enabled);
		},
		shareFile: shareFileWithMobile,
		...(platformType === 'android'
			? { updateTodayWidgetSnapshot: updateAndroidTodayWidgetSnapshot }
			: {}),
		...(platformType !== 'web'
			? {
					wrapHttpService(inner: IHttpService): IHttpService {
						const registry = createGeneratedMobilePluginServerRegistry(
							new CapacitorHttpSessionService()
						);
						return new MobilePluginHttpAdapter(inner, registry);
					}
				}
			: {}),
		...(platformType !== 'web'
			? {
					analytics: {
						async logEvent(name, params) {
							const { FirebaseAnalytics } = await import('@capacitor-firebase/analytics');
							await FirebaseAnalytics.logEvent({ name, params });
						},
						async setEnabled(enabled) {
							const { FirebaseAnalytics } = await import('@capacitor-firebase/analytics');
							await FirebaseAnalytics.setEnabled({ enabled });
						}
					}
				}
			: {}),
		getAndroidInstallationIdentity:
			platformType === 'android' ? readAndroidInstallationIdentity : undefined,
		getIosInstallationIdentity: platformType === 'ios' ? readIosInstallationIdentity : undefined,
		getUpdateAction(): PlatformUpdateAction {
			if (platformType === 'android') return createAndroidUpdateAction();
			if (platformType === 'ios') return createIosUpdateAction();
			return {
				mode: 'external-link',
				canApplyInApp: false,
				actionLabelKey: 'about.update.external',
				async applyUpdate() {
					throw new Error('当前安装没有可用的更新包');
				}
			};
		}
	};
}

export function getBootPlatformAdapter(): HostPlatformAdapter {
	return createMobilePlatformAdapter();
}
