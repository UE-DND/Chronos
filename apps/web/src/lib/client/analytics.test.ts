import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const envState = vi.hoisted(() => ({
	PUBLIC_FIREBASE_API_KEY: '',
	PUBLIC_FIREBASE_APP_ID: '',
	PUBLIC_FIREBASE_AUTH_DOMAIN: '',
	PUBLIC_FIREBASE_MEASUREMENT_ID: '',
	PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '',
	PUBLIC_FIREBASE_PROJECT_ID: '',
	PUBLIC_FIREBASE_STORAGE_BUCKET: ''
}));

const analyticsContext = vi.hoisted(() => ({
	profile: 'chronos-default'
}));

const mockAndroidAnalytics = vi.hoisted(() => ({
	logEvent: vi.fn().mockResolvedValue(undefined),
	setEnabled: vi.fn().mockResolvedValue(undefined)
}));

const firebaseApp = vi.hoisted(() => ({
	initializeApp: vi.fn(),
	getApp: vi.fn(() => ({ name: '[DEFAULT]' })),
	getApps: vi.fn(() => [])
}));

const firebaseWebAnalytics = vi.hoisted(() => ({
	initializeAnalytics: vi.fn(() => ({ app: { name: '[DEFAULT]' } })),
	isSupported: vi.fn().mockResolvedValue(true),
	logEvent: vi.fn(),
	setAnalyticsCollectionEnabled: vi.fn()
}));

vi.mock('$app/env/public', () => ({
	get PUBLIC_FIREBASE_API_KEY() {
		return envState.PUBLIC_FIREBASE_API_KEY;
	},
	get PUBLIC_FIREBASE_APP_ID() {
		return envState.PUBLIC_FIREBASE_APP_ID;
	},
	get PUBLIC_FIREBASE_AUTH_DOMAIN() {
		return envState.PUBLIC_FIREBASE_AUTH_DOMAIN;
	},
	get PUBLIC_FIREBASE_MEASUREMENT_ID() {
		return envState.PUBLIC_FIREBASE_MEASUREMENT_ID;
	},
	get PUBLIC_FIREBASE_MESSAGING_SENDER_ID() {
		return envState.PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
	},
	get PUBLIC_FIREBASE_PROJECT_ID() {
		return envState.PUBLIC_FIREBASE_PROJECT_ID;
	},
	get PUBLIC_FIREBASE_STORAGE_BUCKET() {
		return envState.PUBLIC_FIREBASE_STORAGE_BUCKET;
	}
}));

vi.mock('firebase/app', () => firebaseApp);
vi.mock('firebase/analytics', () => firebaseWebAnalytics);

vi.mock('#lib/boot/profile-registry.ts', () => ({
	resolveActiveProfile: () => ({ profileId: analyticsContext.profile })
}));

function configureWebFirebase() {
	Object.assign(envState, {
		PUBLIC_FIREBASE_API_KEY: 'public-api-key',
		PUBLIC_FIREBASE_APP_ID: '1:123:web:abc',
		PUBLIC_FIREBASE_AUTH_DOMAIN: 'chronos-production.firebaseapp.com',
		PUBLIC_FIREBASE_MEASUREMENT_ID: 'G-ABC123',
		PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '123',
		PUBLIC_FIREBASE_PROJECT_ID: 'chronos-production',
		PUBLIC_FIREBASE_STORAGE_BUCKET: 'chronos-production.firebasestorage.app'
	});
}

async function bindWebAnalytics() {
	const analytics = await import('./analytics');
	const port = new analytics.AnalyticsSession();
	const unbind = port.bind({ platformType: 'web' });
	return { ...analytics, port, unbind };
}

describe('analytics', () => {
	beforeEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
		Object.keys(envState).forEach((key) => ((envState as Record<string, string>)[key] = ''));
		analyticsContext.profile = 'chronos-default';
		vi.stubEnv('DEV', false);
		vi.stubEnv('MODE', 'production');
		firebaseApp.getApps.mockReturnValue([]);
		firebaseWebAnalytics.isSupported.mockResolvedValue(true);
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('does not initialize or send events without Firebase configuration', async () => {
		const { setAnalyticsCollectionEnabled, trackEvent } = await bindWebAnalytics();

		expect(() => setAnalyticsCollectionEnabled(true)).not.toThrow();
		expect(() => trackEvent('onboarding_skip')).not.toThrow();
		expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).not.toHaveBeenCalled();
		expect(firebaseWebAnalytics.logEvent).not.toHaveBeenCalled();
	});

	it('initializes Firebase Web and enables collection when configured', async () => {
		configureWebFirebase();
		const { setAnalyticsCollectionEnabled } = await bindWebAnalytics();

		setAnalyticsCollectionEnabled(true);

		await vi.waitFor(() => {
			expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).toHaveBeenCalledWith(
				expect.anything(),
				true
			);
		});
		expect(firebaseApp.initializeApp).toHaveBeenCalledWith(
			expect.objectContaining({
				projectId: 'chronos-production',
				measurementId: 'G-ABC123'
			})
		);
		expect(firebaseWebAnalytics.initializeAnalytics).toHaveBeenCalledWith(
			{ name: '[DEFAULT]' },
			{ config: { send_page_view: false } }
		);
	});

	it('flushes queued events with Chronos profile and platform properties', async () => {
		configureWebFirebase();
		const { setAnalyticsCollectionEnabled, trackEvent } = await bindWebAnalytics();

		setAnalyticsCollectionEnabled(true);
		trackEvent('share_link_decode_success');

		await vi.waitFor(() => {
			expect(firebaseWebAnalytics.logEvent).toHaveBeenCalledWith(
				expect.anything(),
				'share_link_decode_success',
				{
					chronos_profile: 'chronos-default',
					chronos_platform: 'web'
				}
			);
		});
	});

	it('normalizes plugin event names and forces profile/platform properties', async () => {
		configureWebFirebase();
		const { setAnalyticsCollectionEnabled, port } = await bindWebAnalytics();

		setAnalyticsCollectionEnabled(true);
		port.track('plugin.tool-wallpaper.pick', {
			source: 'plugin',
			bad: { nested: 'value' },
			chronos_profile: 'spoofed-profile',
			chronos_platform: 'ios'
		});

		await vi.waitFor(() => {
			expect(firebaseWebAnalytics.logEvent).toHaveBeenCalledWith(
				expect.anything(),
				'plugin_tool_wallpaper_pick',
				{
					source: 'plugin',
					chronos_profile: 'chronos-default',
					chronos_platform: 'web'
				}
			);
		});
	});

	it('normalizes invalid and reserved names and keys', async () => {
		const { normalizeAnalyticsName, normalizeAnalyticsProperties } = await import('./analytics');

		expect(normalizeAnalyticsName('7/plugin.event', 'event')).toBe('event_7_plugin_event');
		expect(normalizeAnalyticsName('firebase_open', 'event')).toBe('chronos_firebase_open');
		expect(normalizeAnalyticsName('session_start', 'event')).toBe('chronos_session_start');
		expect(normalizeAnalyticsName('x'.repeat(45), 'event')).toHaveLength(40);
		expect(normalizeAnalyticsProperties({ 'a.b': true, '': 1, ignored: null })).toEqual({
			a_b: true,
			param: 1
		});
	});

	it('uses host platform analytics adapter on Android', async () => {
		analyticsContext.profile = 'chronos-cqut-offline';
		const { setAnalyticsCollectionEnabled, trackEvent, AnalyticsSession } =
			await import('./analytics');
		new AnalyticsSession().bind({ platformType: 'android', analytics: mockAndroidAnalytics });

		setAnalyticsCollectionEnabled(true);
		trackEvent('onboarding_skip');

		await vi.waitFor(() => {
			expect(mockAndroidAnalytics.setEnabled).toHaveBeenCalledWith(true);
			expect(mockAndroidAnalytics.logEvent).toHaveBeenCalledWith(
				'onboarding_skip',
				expect.objectContaining({
					chronos_profile: 'chronos-cqut-offline',
					chronos_platform: 'android'
				})
			);
		});
		expect(firebaseApp.initializeApp).not.toHaveBeenCalled();
		expect(firebaseWebAnalytics.initializeAnalytics).not.toHaveBeenCalled();
	});

	it('isolates pending Web initialization and stale plugin events from a new native session', async () => {
		configureWebFirebase();
		const { port, unbind, AnalyticsSession, setAnalyticsCollectionEnabled, trackEvent } =
			await bindWebAnalytics();
		const check = Promise.withResolvers<boolean>();
		const started = Promise.withResolvers<void>();
		firebaseWebAnalytics.isSupported.mockImplementationOnce(() => {
			started.resolve();
			return check.promise;
		});
		setAnalyticsCollectionEnabled(true);
		port.track('old_queued');
		await started.promise;
		unbind();

		const native = new AnalyticsSession();
		native.bind({ platformType: 'android', analytics: mockAndroidAnalytics });
		trackEvent('onboarding_skip');
		setAnalyticsCollectionEnabled(true);
		trackEvent('course_save');
		port.track('stale_plugin_event');
		unbind();
		check.resolve(true);
		await check.promise;
		await Promise.resolve();
		native.track('plugin.tool.pick');
		expect(firebaseWebAnalytics.initializeAnalytics).not.toHaveBeenCalled();
		expect(firebaseWebAnalytics.logEvent).not.toHaveBeenCalled();
		const properties = { chronos_profile: 'chronos-default', chronos_platform: 'android' };
		expect(mockAndroidAnalytics.logEvent.mock.calls).toEqual([
			['course_save', properties],
			['plugin_tool_pick', properties]
		]);
	});

	it('disables an initialized native client and starts a new session without inherited consent', async () => {
		configureWebFirebase();
		const { AnalyticsSession, setAnalyticsCollectionEnabled, trackEvent } =
			await import('./analytics');
		const unbind = new AnalyticsSession().bind({
			platformType: 'android',
			analytics: mockAndroidAnalytics
		});
		setAnalyticsCollectionEnabled(true);
		await Promise.resolve();
		trackEvent('course_save');
		unbind();
		expect(mockAndroidAnalytics.setEnabled).toHaveBeenLastCalledWith(false);
		await bindWebAnalytics();
		trackEvent('onboarding_skip');
		setAnalyticsCollectionEnabled(true);
		trackEvent('share_link_decode_success');
		await vi.waitFor(() => {
			expect(firebaseWebAnalytics.logEvent.mock.calls).toEqual([
				[
					expect.anything(),
					'share_link_decode_success',
					{ chronos_profile: 'chronos-default', chronos_platform: 'web' }
				]
			]);
		});
		expect(mockAndroidAnalytics.logEvent.mock.calls).toEqual([
			['course_save', { chronos_profile: 'chronos-default', chronos_platform: 'android' }]
		]);
	});

	it('drops native events if consent ends before the adapter is ready', async () => {
		const { AnalyticsSession, setAnalyticsCollectionEnabled, trackEvent } =
			await import('./analytics');
		const ready = Promise.withResolvers<void>();
		mockAndroidAnalytics.setEnabled.mockReturnValueOnce(ready.promise);
		new AnalyticsSession().bind({ platformType: 'android', analytics: mockAndroidAnalytics });
		setAnalyticsCollectionEnabled(true);
		trackEvent('course_save');
		setAnalyticsCollectionEnabled(false);
		ready.resolve();
		await ready.promise;
		expect(mockAndroidAnalytics.setEnabled).toHaveBeenLastCalledWith(false);
		expect(mockAndroidAnalytics.logEvent).not.toHaveBeenCalled();
	});

	it('does not initialize or queue events until collection is enabled', async () => {
		configureWebFirebase();
		const { port, setAnalyticsCollectionEnabled } = await bindWebAnalytics();

		port.track('before_consent');
		expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).not.toHaveBeenCalled();

		setAnalyticsCollectionEnabled(true);
		await vi.waitFor(() => {
			expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).toHaveBeenCalledWith(
				expect.anything(),
				true
			);
		});
		expect(firebaseWebAnalytics.logEvent).not.toHaveBeenCalled();
	});

	it('stops collection and drops queued and future events when consent is withdrawn', async () => {
		configureWebFirebase();
		const { port, setAnalyticsCollectionEnabled } = await bindWebAnalytics();

		setAnalyticsCollectionEnabled(true);
		port.track('queued_event');
		setAnalyticsCollectionEnabled(false);
		port.track('after_opt_out');
		setAnalyticsCollectionEnabled(true);
		port.track('after_opt_in');
		await vi.waitFor(() => {
			expect(firebaseWebAnalytics.logEvent.mock.calls.map((args) => args[1])).toEqual([
				'after_opt_in'
			]);
		});
		setAnalyticsCollectionEnabled(false);
		expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).toHaveBeenLastCalledWith(
			expect.anything(),
			false
		);
	});

	it('keeps collection disabled in development builds', async () => {
		configureWebFirebase();
		vi.stubEnv('DEV', true);
		const { setAnalyticsCollectionEnabled } = await bindWebAnalytics();

		setAnalyticsCollectionEnabled(true);
		await Promise.resolve();
		expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).not.toHaveBeenCalled();
		expect(firebaseWebAnalytics.logEvent).not.toHaveBeenCalled();
	});

	it('keeps collection disabled in test mode even when a Firebase project is configured', async () => {
		configureWebFirebase();
		vi.stubEnv('MODE', 'test');
		const { setAnalyticsCollectionEnabled } = await bindWebAnalytics();

		setAnalyticsCollectionEnabled(true);
		await Promise.resolve();
		expect(firebaseWebAnalytics.setAnalyticsCollectionEnabled).not.toHaveBeenCalled();
		expect(firebaseWebAnalytics.logEvent).not.toHaveBeenCalled();
	});
});
