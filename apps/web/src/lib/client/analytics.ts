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
import type { HostPlatformAdapter } from '#lib/platform/host-platform.ts';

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

type AnalyticsQueue = [string, AnalyticsProperties][];
type AnalyticsPlatform = Pick<HostPlatformAdapter, 'platformType' | 'analytics'>;
let active: { session: AnalyticsSession; platform: AnalyticsPlatform } | undefined;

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

function canInitializeAnalytics(platform: AnalyticsPlatform['platformType']): boolean {
	if (import.meta.env.DEV || import.meta.env.MODE === 'test' || !__ANALYTICS_ENABLED__)
		return false;
	if (platform === 'android') return __FIREBASE_ANDROID_CONFIGURED__;
	if (platform === 'ios') return __FIREBASE_IOS_CONFIGURED__;
	return hasFirebaseWebConfig();
}

/** One event port per engine. Only its current consent window owns a queue. */
export class AnalyticsSession implements IAnalyticsService {
	private client?: AnalyticsClient;
	private pending?: AnalyticsQueue;

	bind(platform: AnalyticsPlatform): () => void {
		active?.session.setEnabled(false);
		const binding = { session: this, platform };
		active = binding;
		return () => {
			if (active !== binding) return;
			active = undefined;
			this.setEnabled(false);
		};
	}

	setEnabled(enabled: boolean): void {
		if (!enabled) {
			if (this.pending) this.pending.length = 0;
			this.pending = undefined;
			const client = this.client;
			this.client = undefined;
			void client?.setEnabled(false)?.catch((error) => {
				console.error('[analytics] Could not disable collection', error);
			});
			return;
		}
		if (
			this.pending ||
			this.client ||
			active?.session !== this ||
			!canInitializeAnalytics(active.platform.platformType)
		)
			return;
		const queue: AnalyticsQueue = [];
		this.pending = queue;
		void this.initialize(active.platform, queue).catch((error) => {
			if (this.pending !== queue) return;
			this.setEnabled(false);
			console.error('[analytics] Could not enable collection', error);
		});
	}

	private async initialize(platform: AnalyticsPlatform, queue: AnalyticsQueue) {
		if (platform.platformType === 'android' || platform.platformType === 'ios') {
			this.client = platform.analytics;
		} else {
			const { initializeApp, getApps, getApp } = await import('firebase/app');
			const { initializeAnalytics, isSupported, logEvent, setAnalyticsCollectionEnabled } =
				await import('firebase/analytics');
			const supported = await isSupported();
			if (this.pending !== queue) return;
			if (supported) {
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
				const analyticsInstance = initializeAnalytics(getApp(), {
					config: { send_page_view: false }
				});
				this.client = {
					logEvent: (name, params) => logEvent(analyticsInstance, name, params),
					setEnabled: (enabled) => setAnalyticsCollectionEnabled(analyticsInstance, enabled)
				};
			}
		}
		const client = this.client;
		if (client) await client.setEnabled(true);
		if (this.pending !== queue) return;
		this.pending = undefined;
		for (const [name, properties] of queue) this.send(name, properties);
	}

	private send(event: string, params: AnalyticsProperties): void {
		void this.client?.logEvent(event, params)?.catch((error) => {
			console.error('[analytics] Could not send event', error);
		});
	}

	track(name: string, properties?: Record<string, unknown>): void {
		if ((!this.pending && !this.client) || active?.session !== this) return;
		const event = normalizeAnalyticsName(name, 'event');
		const platform = active.platform.platformType;
		const params = {
			...normalizeAnalyticsProperties(properties),
			chronos_profile: resolveActiveProfile().profileId,
			chronos_platform: platform === 'android' || platform === 'ios' ? platform : 'web'
		};
		if (this.pending) this.pending.push([event, params]);
		else this.send(event, params);
	}
}

/** Applies the persisted user choice and starts or stops collection immediately. */
export function setAnalyticsCollectionEnabled(enabled: boolean): void {
	active?.session.setEnabled(enabled);
}

export function trackEvent(name: HostAnalyticsEvent, properties?: AnalyticsProperties): void {
	active?.session.track(name, properties);
}
