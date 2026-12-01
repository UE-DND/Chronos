/// <reference types="vite-plus/client" />

declare namespace App {
	interface PageState {
		chronosNavigation?: import('./lib/navigation/nav-stack').NavigationMarker;
	}
}

interface BeforeInstallPromptEvent extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface Window {
	__chronosInstallPrompt?: BeforeInstallPromptEvent | null;
	__chronosHideBootFallback?: () => void;
	__chronosShowBootFailure?: () => void;
	__chronosAppMounted?: boolean;
	__chronosStartupDisplayReady?: boolean;
}

declare module 'virtual:pwa-info' {
	export interface PwaInfo {
		pwaInDevEnvironment: boolean;
		webManifest: {
			href: string;
			useCredentials: boolean;
			linkTag: string;
		};
		registerSW?: {
			inline: boolean;
			mode: 'inline' | 'script' | 'script-defer';
			inlinePath: string;
			registerPath: string;
			scope: string;
			type: 'classic' | 'module';
			scriptTag?: string;
		};
	}

	export const pwaInfo: PwaInfo | undefined;
}

declare module 'virtual:pwa-register' {
	export interface RegisterSWOptions {
		immediate?: boolean;
		onNeedRefresh?: () => void;
		onOfflineReady?: () => void;
		onRegistered?: (registration: ServiceWorkerRegistration | undefined) => void;
		onRegisteredSW?: (
			swScriptUrl: string,
			registration: ServiceWorkerRegistration | undefined
		) => void;
		onRegisterError?: (error: unknown) => void;
	}

	export function registerSW(options?: RegisterSWOptions): (reloadPage?: boolean) => Promise<void>;
}

declare const __BUILD_TIME__: string;
declare const __CHRONOS_PROFILE__: string;
declare const __ANALYTICS_ENABLED__: boolean;
declare const __FIREBASE_ANDROID_CONFIGURED__: boolean;
declare const __CHRONOS_PLATFORM_TARGET__: string;
declare const __ANDROID_RELEASE_FEED_URL__: string;
declare const __IOS_RELEASE_FEED_URL__: string;
declare const __FIREBASE_IOS_CONFIGURED__: boolean;

declare module '$chronos-platform-adapter' {
	export function getBootPlatformAdapter(): import('#lib/platform/host-platform.ts').HostPlatformAdapter;
}

/** Only browser regression builds expose element-scoped animation controls. */
