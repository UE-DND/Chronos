import {
	PUBLIC_FIREBASE_API_KEY,
	PUBLIC_FIREBASE_APP_ID,
	PUBLIC_FIREBASE_AUTH_DOMAIN,
	PUBLIC_FIREBASE_MEASUREMENT_ID,
	PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	PUBLIC_FIREBASE_PROJECT_ID,
	PUBLIC_FIREBASE_STORAGE_BUCKET
} from '$app/env/public';
import type { IAnalyticsService } from '@chronos/core';
import { resolveActiveProfile } from '#lib/boot/profile-registry.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';

/** Host-owned analytics events (apps/web UI, PWA, settings). Plugin events use `trackPluginAnalytics`. */
export type HostAnalyticsEvent =
	| `wallpaper_${'pick' | 'crop_cancel' | 'crop_confirm' | 'clear'}`
	| `wallpaper_${'colors_change' | 'mask_change' | 'source_change'}`
	| 'shell_tab_scroll_top'
	| `onboarding_${'step_next' | 'step_back' | 'skip'}`
	| `onboarding_${'legal_continue' | 'start_import' | 'layout_selected'}`
	| `empty_import_${'click' | 'guide_open'}`
	| `timetable_week_${'swipe' | 'scrub' | 'jump_current'}`
	| `course_${'detail_open' | 'editor_open' | 'save' | 'delete'}`
	| `import_${'source_select' | 'mode_select' | 'confirm'}`
	| `share_link_decode_${'success' | 'fail'}`
	| 'export_copy_link'
	| `export_slot_execute_${'attempt' | 'success' | 'fail'}`
	| `settings_${'theme' | 'color_scheme' | 'layout' | 'capsule_corner' | 'locale'}_change`
	| `settings_${'haptic_feedback' | 'period_highlight' | 'reduce_motion' | 'prepare_reminder'}_change`
	| `timetable_${'switch' | 'delete' | 'overlap_expand'}`
	| `timetable_${'course_reorder' | 'course_delete_week' | 'details_save' | 'details_reset'}`
	| `pwa_install_${'prompt_show' | 'accept' | 'snooze' | 'dismiss' | 'cta_click'}`
	| `pwa_update_${'apply' | 'install_fail'}`
	| `android_update_${'start' | 'confirmation' | 'result'}`
	| 'external_update_open'
	| `update_check_${'attempt' | 'success' | 'fail'}`
	| 'release_detail_open'
	| 'about_clear_all_data'
	| 'developer_page_open';

type AnalyticsProperties = Record<string, string | number | boolean>;

interface AnalyticsClient {
	logEvent(name: string, params?: AnalyticsProperties): Promise<void> | void;
	setEnabled(enabled: boolean): Promise<void> | void;
}

let client: AnalyticsClient | null = null;
let pending: Array<[string, AnalyticsProperties | undefined]> | null = null;
let analyticsPort: IAnalyticsService | null = null;
let initializing: Promise<void> | null = null;
let collectionEnabled = false;

const RESERVED_EVENT_PREFIXES = ['firebase_', 'google_', 'ga_'];
const RESERVED_EVENT_NAMES = new Set(
	'ad_activeview app_clear_data app_exception app_remove app_store_refund app_update app_upgrade dynamic_link_app_open dynamic_link_app_update error firebase_campaign first_open first_visit in_app_purchase notification_dismiss notification_foreground notification_open notification_receive notification_send os_update screen_view session_start user_engagement'.split(
		' '
	)
);
const GA_NAME_PATTERN = /[^A-Za-z0-9_]+/g;
const MAX_ANALYTICS_PROPERTIES = 23;

function isAnalyticsPropertyValue(value: unknown): value is string | number | boolean {
	if (typeof value === 'string' || typeof value === 'boolean') return true;
	return typeof value === 'number' && Number.isFinite(value);
}

export function normalizeAnalyticsName(value: string, fallback: string): string {
	let normalized = value.replace(GA_NAME_PATTERN, '_').replace(/^_+|_+$/g, '');
	if (!normalized) normalized = fallback;
	if (!/^[A-Za-z]/.test(normalized)) normalized = `event_${normalized}`;
	const lowercase = normalized.toLowerCase();
	if (
		RESERVED_EVENT_PREFIXES.some((prefix) => lowercase.startsWith(prefix)) ||
		RESERVED_EVENT_NAMES.has(lowercase)
	) {
		normalized = `chronos_${normalized}`;
	}
	return normalized.slice(0, 40);
}

export function normalizeAnalyticsProperties(
	properties?: Record<string, unknown>
): AnalyticsProperties {
	const normalized: AnalyticsProperties = {};
	for (const [key, value] of Object.entries(properties ?? {})) {
		if (
			!isAnalyticsPropertyValue(value) ||
			Object.keys(normalized).length >= MAX_ANALYTICS_PROPERTIES
		)
			continue;
		const normalizedKey = normalizeAnalyticsName(key, 'param');
		if (normalizedKey === 'chronos_profile' || normalizedKey === 'chronos_platform') continue;
		normalized[normalizedKey] = typeof value === 'string' ? value.slice(0, 100) : value;
	}
	return normalized;
}

function hasFirebaseWebConfig(): boolean {
	return Boolean(
		PUBLIC_FIREBASE_API_KEY.trim() &&
		PUBLIC_FIREBASE_APP_ID.trim() &&
		PUBLIC_FIREBASE_AUTH_DOMAIN.trim() &&
		PUBLIC_FIREBASE_MEASUREMENT_ID.trim() &&
		PUBLIC_FIREBASE_MESSAGING_SENDER_ID.trim() &&
		PUBLIC_FIREBASE_PROJECT_ID.trim()
	);
}

function nativeAnalyticsPlatform(): 'android' | 'ios' | null {
	const platform = getHostPlatform().platformType;
	return platform === 'android' || platform === 'ios' ? platform : null;
}

export function bindAnalyticsPort(service: IAnalyticsService): void {
	analyticsPort = service;
}

function canInitializeAnalytics(): boolean {
	return (
		!import.meta.env.DEV &&
		import.meta.env.MODE !== 'test' &&
		__ANALYTICS_ENABLED__ &&
		(nativeAnalyticsPlatform() === 'android'
			? __FIREBASE_ANDROID_CONFIGURED__
			: nativeAnalyticsPlatform() === 'ios'
				? __FIREBASE_IOS_CONFIGURED__
				: hasFirebaseWebConfig())
	);
}

/** Applies the persisted user choice and starts or stops collection immediately. */
export function setAnalyticsCollectionEnabled(enabled: boolean): void {
	const changed = collectionEnabled !== enabled;
	if (!enabled) {
		collectionEnabled = false;
		pending = null;
		if (client) void client.setEnabled(false);
		return;
	}
	if (!canInitializeAnalytics()) {
		collectionEnabled = false;
		pending = null;
		return;
	}

	collectionEnabled = true;
	if (client) {
		if (changed) void client.setEnabled(true);
		return;
	}
	if (initializing) {
		pending ??= [];
		return;
	}
	initAnalytics();
}

function initAnalytics() {
	pending = [];
	initializing = (async () => {
		if (nativeAnalyticsPlatform()) {
			client = getHostPlatform().analytics ?? null;
		} else {
			const { initializeApp, getApps, getApp } = await import('firebase/app');
			if (getApps().length === 0) {
				initializeApp({
					apiKey: PUBLIC_FIREBASE_API_KEY,
					authDomain: PUBLIC_FIREBASE_AUTH_DOMAIN,
					projectId: PUBLIC_FIREBASE_PROJECT_ID,
					storageBucket: PUBLIC_FIREBASE_STORAGE_BUCKET || undefined,
					messagingSenderId: PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
					appId: PUBLIC_FIREBASE_APP_ID,
					measurementId: PUBLIC_FIREBASE_MEASUREMENT_ID
				});
			}
			const { initializeAnalytics, isSupported, logEvent, setAnalyticsCollectionEnabled } =
				await import('firebase/analytics');
			if (!(await isSupported())) {
				pending = null;
				return;
			}
			const analyticsInstance = initializeAnalytics(getApp(), {
				config: { send_page_view: false }
			});
			client = {
				logEvent(name, params) {
					logEvent(analyticsInstance, name, params);
				},
				setEnabled(enabled) {
					setAnalyticsCollectionEnabled(analyticsInstance, enabled);
				}
			};
		}
		if (client) {
			await client.setEnabled(collectionEnabled);
			if (!collectionEnabled) {
				pending = null;
				await client.setEnabled(false);
				return;
			}
			const queued = pending;
			pending = null;
			for (const [name, properties] of queued ?? []) {
				logWithClient(client, name, properties);
			}
		}
	})()
		.catch(() => {
			pending = null;
		})
		.finally(() => {
			initializing = null;
		});
}

export function buildAnalyticsProperties(
	properties?: Record<string, unknown>
): AnalyticsProperties {
	return {
		...normalizeAnalyticsProperties(properties),
		chronos_profile: resolveActiveProfile().profileId,
		chronos_platform: nativeAnalyticsPlatform() ?? 'web'
	};
}

function logWithClient(
	activeClient: AnalyticsClient,
	name: string,
	properties?: AnalyticsProperties
) {
	void activeClient.logEvent(
		normalizeAnalyticsName(name, 'event'),
		buildAnalyticsProperties(properties)
	);
}

/** Firebase Analytics capture — accepts host and plugin event names. */
export function captureAnalyticsEvent(name: string, properties?: Record<string, unknown>) {
	if (!collectionEnabled) return;
	if (client) {
		logWithClient(client, name, properties as AnalyticsProperties | undefined);
		return;
	}
	pending?.push([name, normalizeAnalyticsProperties(properties)]);
}

/** UI telemetry facade — routes through `IAnalyticsService` when the engine port is bound. */
export function trackEvent(
	name: HostAnalyticsEvent,
	properties?: Record<string, string | number | boolean>
) {
	if (analyticsPort) {
		analyticsPort.track(name, properties);
		return;
	}
	captureAnalyticsEvent(name, properties);
}
