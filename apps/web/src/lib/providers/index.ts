import { appLocalStorage } from '#lib/storage/storage-namespace.ts';
import { createPersistentStorageRequest } from '#lib/storage/persistent-storage.ts';
import { HOST_BUILD } from '#lib/config/app-meta.ts';
import { resolve } from '$app/paths';
import { ProfilePolicyHttpAdapter } from './profile-policy-http';
import { resolveActiveProfile } from '#lib/boot/profile-registry.ts';
import type { ChronosDB } from '#lib/storage/db.ts';
import { DexieStorageProvider } from './dexie-storage';
import { WebHttpProxyProvider } from './web-http';
import { PluginProxyHttpAdapter } from './plugin-proxy-http';
import { WebErrorCaptureProvider } from './web-error-capture';
import { PUBLIC_CHRONOS_SHARE_IMPORT_URL } from '$app/env/public';
import { captureAnalyticsEvent } from '#lib/client/analytics.ts';
import type {
	IAnalyticsService,
	ICoursePresentationService,
	IHostNavigation,
	IHttpService,
	IRuntimeService,
	PlatformType
} from '@chronos/core';

const utf8Encoder = new TextEncoder();

/** Web runtime port: SHA-256 via Web Crypto. */
export class WebRuntimeProvider implements IRuntimeService {
	readonly platform = 'web' as const;

	async sha256(data: string | Uint8Array): Promise<string> {
		const bytes = typeof data === 'string' ? utf8Encoder.encode(data) : data;
		const hashBuffer = await crypto.subtle.digest('SHA-256', bytes as unknown as ArrayBuffer);
		return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, '0')).join('');
	}
}

/** Bridges custom engine and plugin telemetry events to Firebase Analytics. */
export class WebAnalyticsProvider implements IAnalyticsService {
	track(event: string, properties?: Record<string, unknown>): void {
		captureAnalyticsEvent(event, properties);
	}
}

export { DexieStorageProvider, WebHttpProxyProvider, PluginProxyHttpAdapter };

export interface WebProviderOptions {
	database?: ChronosDB;
	localStorage?: Storage | null;
	allowedDomains?: string[];
	enablePluginProxy?: boolean;
	platform?: PlatformType;
	wrapHttpService?: (inner: IHttpService) => IHttpService;
	navigation?: IHostNavigation;
	coursePresentation?: ICoursePresentationService;
}

/** Creates an instance of all Web standard providers. */
export function createWebProviders(options?: WebProviderOptions) {
	const baseHttp = new WebHttpProxyProvider(options?.allowedDomains);
	let http: IHttpService =
		options?.enablePluginProxy === true ? new PluginProxyHttpAdapter(baseHttp) : baseHttp;
	if (options?.wrapHttpService) http = options.wrapHttpService(http);

	const profile = resolveActiveProfile();
	const denied = profile.deniedPluginServerActions;
	if (denied?.length) http = new ProfilePolicyHttpAdapter(http, denied);
	return {
		storage: new DexieStorageProvider(
			options?.database,
			options?.localStorage,
			undefined,
			{
				profileId: profile.profileId,
				preinstallIds: profile.preinstall.map((entry) => entry.id),
				hostVersion: HOST_BUILD.version,
				hostBuildId: HOST_BUILD.buildId
			},
			options?.platform === undefined || options?.platform === 'web'
				? createPersistentStorageRequest(
						typeof navigator !== 'undefined' ? navigator.storage : undefined,
						options?.localStorage === undefined
							? typeof window !== 'undefined' && typeof localStorage !== 'undefined'
								? appLocalStorage()
								: null
							: options.localStorage
					)
				: undefined
		),
		http,
		runtime: new WebRuntimeProvider(),
		analytics: new WebAnalyticsProvider(),
		errorCapture: new WebErrorCaptureProvider()
	};
}

/** Creates a ChronosEnv facade populated with Web providers. */
export function createWebChronosEnv(options?: WebProviderOptions) {
	const providers = createWebProviders(options);
	return {
		platform: options?.platform ?? ('web' as const),
		hostLinks: {
			getImportUrl: () => {
				if (options?.platform === 'ios' || options?.platform === 'android') {
					return PUBLIC_CHRONOS_SHARE_IMPORT_URL.trim() || null;
				}
				return typeof window === 'undefined'
					? null
					: new URL(resolve('s'), window.location.origin).href;
			}
		},
		...providers,
		...(options?.navigation ? { navigation: options.navigation } : {}),
		...(options?.coursePresentation ? { coursePresentation: options.coursePresentation } : {})
	};
}
