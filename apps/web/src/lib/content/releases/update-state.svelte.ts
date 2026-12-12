import { appStartup } from '#lib/boot/startup.svelte.ts';
import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
import { SvelteDate } from 'svelte/reactivity';
import { APP_VERSION, HOST_BUILD } from '#lib/config/app-meta.ts';
import { trackEvent } from '#lib/client/analytics.ts';
import type { AppResult } from '@chronos/core';
import type { ReleaseCatalog } from './local-catalog';
import { compareReleaseVersions, type Release } from './release';
import {
	createReleaseFeedAdapter,
	type ReleaseFeedAdapter,
	type ReleaseFeedKind
} from './release-feed-adapter';
import {
	isSwUpdatePending,
	probeSwUpdate,
	SwUpdateError,
	type ApplyUpdateOptions
} from '#lib/client/pwa-sw.ts';
import { applyPreparedWebUpdate } from '#lib/client/web-host-update.ts';
import {
	getHostPlatform,
	type PlatformUpdateAction,
	type HostUpdatePhase,
	type NativeUpdateState
} from '#lib/platform/host-platform.ts';

export type UpdateSource = 'none' | 'semver' | 'sw' | 'both';
export type InstallPhase = HostUpdatePhase;

export interface ServiceWorkerAdapter {
	isSupported(): boolean;
	isUpdatePending(): boolean;
	checkForUpdate(): Promise<boolean>;
	applyUpdateAndReload(options?: ApplyUpdateOptions): Promise<void>;
}

interface SoftwareUpdateState {
	nativeState: NativeUpdateState | null;
	checking: boolean;
	updating: boolean;
	installPhase: InstallPhase | null;
	installPercent: number | null;
	hasUpdate: boolean;
	hasNewerVersion: boolean;
	updateSource: UpdateSource;
	currentVersion: string;
	latestRelease: Release | null;
	errorMessage: string | null;
	lastChecked: SvelteDate | null;
	packageShared: boolean;
}

export interface UpdateStateOptions {
	allowLocalFallback?: boolean;
	currentVersion?: string;
	releaseFeedAdapter?: ReleaseFeedAdapter;
	swAdapter?: ServiceWorkerAdapter;
	platformUpdateAction?: PlatformUpdateAction;
	fetchLatestRelease?: () => Promise<AppResult<Release>>;
	localCatalog?: ReleaseCatalog;
	checkSwUpdate?: () => Promise<boolean>;
	applyUpdate?: (options?: ApplyUpdateOptions) => Promise<void>;
}

const IOS_PACKAGE_ERROR_CODES = new Set([
	'plugin_prepare_failed',
	'integrity_mismatch',
	'download_failed',
	'download_canceled',
	'share_canceled',
	'share_failed',
	'invalid_descriptor'
]);

function readErrorCode(error: unknown, fallback: string): string {
	return typeof error === 'object' && error != null && 'code' in error
		? String(error.code)
		: fallback;
}

export function createUpdateState(options: UpdateStateOptions = {}) {
	const currentVersion = options.currentVersion ?? APP_VERSION;
	const hostUpdateAction = options.platformUpdateAction ?? getHostPlatform().getUpdateAction?.();
	const isNativeUpdatePlatform = hostUpdateAction?.mode === 'native-apk';
	const isIosPackageUpdate = hostUpdateAction?.mode === 'external-ipa';
	const feedKind: ReleaseFeedKind = isNativeUpdatePlatform
		? 'android'
		: isIosPackageUpdate
			? 'ios'
			: 'web';
	const requiresPublishedFeed = feedKind !== 'web';
	const feedUrl =
		feedKind === 'android' && typeof __ANDROID_RELEASE_FEED_URL__ === 'string'
			? __ANDROID_RELEASE_FEED_URL__
			: feedKind === 'ios' && typeof __IOS_RELEASE_FEED_URL__ === 'string'
				? __IOS_RELEASE_FEED_URL__
				: undefined;
	const feedAdapter: ReleaseFeedAdapter =
		options.releaseFeedAdapter ??
		createReleaseFeedAdapter({
			fetchLatestRelease: options.fetchLatestRelease,
			localCatalog: options.localCatalog,
			versionUrl: feedUrl,
			allowLocalFallback: options.allowLocalFallback ?? !requiresPublishedFeed,
			requireVersionUrl: requiresPublishedFeed,
			feedKind
		});

	const swAdapter: ServiceWorkerAdapter = options.swAdapter ?? {
		isSupported: () => typeof window !== 'undefined' && 'serviceWorker' in navigator,
		isUpdatePending: isSwUpdatePending,
		checkForUpdate: options.checkSwUpdate ?? probeSwUpdate,
		applyUpdateAndReload: options.applyUpdate ?? applyPreparedWebUpdate
	};

	let cachedCheckSnapshot = $state<{ release: Release | null; hasNewerVersion: boolean } | null>(
		null
	);
	let checking = $state(true);
	let updating = $state(false);
	let installPhase = $state<InstallPhase | null>(null);
	let installPercent = $state<number | null>(null);
	let hasUpdate = $state(false);
	let hasNewerVersion = $state(false);
	let updateSource = $state<UpdateSource>('none');
	let latestRelease = $state<Release | null>(null);
	let errorMessage = $state<string | null>(null);
	let lastChecked = $state<SvelteDate | null>(null);
	let packageShared = $state(false);
	let nativeState = $state.raw<NativeUpdateState | null>(null);

	const updateErrorKey = (code: string) =>
		`about.update.${isIosPackageUpdate ? 'ios' : 'android'}.error.${code}`;

	const onProgress = (progress: { phase: HostUpdatePhase; percent: number | null }) => {
		installPhase = progress.phase;
		installPercent = progress.percent;
	};

	function applyUpdateSignals(newerVersion: boolean, swHasUpdate: boolean) {
		hasNewerVersion = newerVersion;
		hasUpdate = newerVersion || swHasUpdate;
		updateSource =
			newerVersion && swHasUpdate ? 'both' : newerVersion ? 'semver' : swHasUpdate ? 'sw' : 'none';
	}

	function applyNativeState(snapshot: NativeUpdateState) {
		nativeState = snapshot;
		if (snapshot.phase === 'idle') return;
		const active = !['succeeded', 'failed', 'canceled'].includes(snapshot.phase);
		updating = active;
		installPhase = active ? (snapshot.phase as HostUpdatePhase) : null;
		installPercent = snapshot.percent;
		errorMessage =
			snapshot.phase === 'failed' ? updateErrorKey(snapshot.errorCode ?? 'install_failed') : null;
		const targetNewer =
			snapshot.targetVersion != null &&
			compareReleaseVersions(snapshot.targetVersion, currentVersion) > 0;
		if (active || (snapshot.phase === 'failed' && targetNewer)) {
			hasUpdate = true;
			hasNewerVersion = targetNewer;
		}
		if (snapshot.phase === 'succeeded' && !hasNewerVersion) applyUpdateSignals(false, false);
	}

	async function observeNativeUpdate(): Promise<() => void> {
		const native = hostUpdateAction?.native;
		if (!native) return () => {};
		let receivedEvent = false;
		const dispose = await native.subscribe((snapshot) => {
			receivedEvent = true;
			applyNativeState(snapshot);
		});
		try {
			const snapshot = await native.getState();
			if (!receivedEvent) applyNativeState(snapshot);
		} catch {
			dispose();
			errorMessage = updateErrorKey('install_failed');
			return () => {};
		}
		return dispose;
	}

	async function runNativeAction(action: 'continueUpdate' | 'cancelUpdate') {
		try {
			if (hostUpdateAction?.native) applyNativeState(await hostUpdateAction.native[action]());
		} catch {
			errorMessage = updateErrorKey('install_failed');
		}
	}

	function handleCheckFallback(swHasUpdate: boolean, failureMessage: string) {
		if (swHasUpdate) {
			applyUpdateSignals(false, true);
			cachedCheckSnapshot = { release: latestRelease, hasNewerVersion };
			trackEvent('update_check_success', { has_update: true, update_source: updateSource });
		} else if (!requiresPublishedFeed && cachedCheckSnapshot) {
			latestRelease = cachedCheckSnapshot.release;
			const newerVersion =
				cachedCheckSnapshot.release != null
					? compareReleaseVersions(cachedCheckSnapshot.release.tagName, currentVersion) > 0
					: cachedCheckSnapshot.hasNewerVersion;
			applyUpdateSignals(newerVersion, false);
			trackEvent('update_check_success', {
				has_update: hasUpdate,
				latest_version: latestRelease?.tagName ?? '',
				update_source: updateSource,
				cached: true
			});
		} else {
			errorMessage = failureMessage;
			applyUpdateSignals(false, false);
			trackEvent('update_check_fail', { error_message: errorMessage });
		}
	}

	async function performCheck(): Promise<boolean> {
		checking = true;
		errorMessage = null;
		packageShared = false;
		trackEvent('update_check_attempt');

		let swHasUpdate = false;
		try {
			swHasUpdate =
				!requiresPublishedFeed &&
				(swAdapter.isUpdatePending() || (await swAdapter.checkForUpdate()));
			const result = await feedAdapter.fetchLatestRelease();
			if (result.ok) {
				const release = result.value;
				latestRelease = release;
				const newerVersion = compareReleaseVersions(release.tagName, currentVersion) > 0;
				const hasNewBuild = Boolean(
					release.hostUpdate && release.hostUpdate.host.buildId !== HOST_BUILD.buildId
				);
				applyUpdateSignals(newerVersion, swHasUpdate || hasNewBuild);
				cachedCheckSnapshot = { release: latestRelease, hasNewerVersion };
				trackEvent('update_check_success', {
					has_update: hasUpdate,
					latest_version: release.tagName,
					update_source: updateSource
				});
				return true;
			}
			handleCheckFallback(swHasUpdate, result.error.message);
		} catch (err) {
			handleCheckFallback(swHasUpdate, err instanceof Error ? err.message : '检查更新失败');
		} finally {
			lastChecked = new SvelteDate();
			checking = false;
			if (nativeState) applyNativeState(nativeState);
		}
		return false;
	}

	let checkInFlight: Promise<boolean> | undefined;
	function checkUpdate(): Promise<boolean> {
		return (checkInFlight ??= performCheck().finally(() => {
			checkInFlight = undefined;
		}));
	}

	const platformUpdateAction: PlatformUpdateAction | undefined = isNativeUpdatePlatform
		? hostUpdateAction
		: hostUpdateAction
			? {
					...hostUpdateAction,
					applyUpdate: (release, opts) =>
						hostUpdateAction.canApplyInApp
							? swAdapter.applyUpdateAndReload(opts)
							: hostUpdateAction.applyUpdate(release, opts)
				}
			: undefined;

	async function installUpdate() {
		if (appStartup.state.failure) {
			errorMessage = hostT('startup.pluginsFailed');
			return;
		}
		if (updating) return;
		updating = true;
		errorMessage = null;

		if (isNativeUpdatePlatform) {
			if (!platformUpdateAction?.native) {
				updating = false;
				errorMessage = 'about.update.android.error.install_failed';
				return;
			}
			try {
				if (nativeState?.phase === 'failed' && !latestRelease) {
					applyNativeState(await platformUpdateAction.native.continueUpdate());
				} else {
					await platformUpdateAction.applyUpdate(latestRelease, { onProgress });
				}
				applyNativeState(await platformUpdateAction.native.getState());
			} catch (error) {
				updating = false;
				errorMessage = `about.update.android.error.${readErrorCode(error, 'install_failed')}`;
			}
			return;
		}

		if (isIosPackageUpdate && platformUpdateAction) {
			installPhase = 'downloading';
			installPercent = null;
			try {
				await platformUpdateAction.applyUpdate(latestRelease, { onProgress });
				packageShared = true;
			} catch (error) {
				packageShared = false;
				const code = readErrorCode(error, '');
				errorMessage = `about.update.ios.error.${IOS_PACKAGE_ERROR_CODES.has(code) ? code : 'download_failed'}`;
			} finally {
				updating = false;
				installPhase = null;
				installPercent = null;
			}
			return;
		}

		if (platformUpdateAction && !platformUpdateAction.canApplyInApp) {
			trackEvent('external_update_open');
			try {
				await platformUpdateAction.applyUpdate(latestRelease);
			} catch (err) {
				errorMessage = err instanceof Error ? err.message : '打开更新链接失败';
			} finally {
				updating = false;
			}
			return;
		}

		installPhase = 'downloading';
		installPercent = null;
		trackEvent('pwa_update_apply');
		try {
			await (platformUpdateAction
				? platformUpdateAction.applyUpdate(latestRelease, { onProgress })
				: swAdapter.applyUpdateAndReload({ onProgress }));
			// Reload should unmount the page; reset if the browser did not navigate.
			updating = false;
			installPhase = null;
			installPercent = 0;
		} catch (err) {
			updating = false;
			installPhase = null;
			installPercent = 0;
			errorMessage =
				err instanceof SwUpdateError && err.code === 'download_timeout'
					? 'about.update.error.downloadTimeout'
					: err instanceof SwUpdateError &&
						  (err.code === 'download_failed' || err.code === 'no_registration')
						? 'about.update.error.downloadFailed'
						: 'about.update.error.installFailed';
			trackEvent('pwa_update_install_fail', {
				code: err instanceof SwUpdateError ? err.code : 'install_failed'
			});
		}
	}

	const state = $derived({
		nativeState,
		checking,
		updating,
		installPhase,
		installPercent,
		hasUpdate,
		hasNewerVersion,
		updateSource,
		currentVersion,
		latestRelease,
		errorMessage,
		lastChecked,
		packageShared
	} satisfies SoftwareUpdateState);

	return {
		get state() {
			return state;
		},
		get updateAction() {
			return platformUpdateAction;
		},
		observeNativeUpdate,
		continueNativeUpdate: () => runNativeAction('continueUpdate'),
		cancelNativeUpdate: () => runNativeAction('cancelUpdate'),
		checkUpdate,
		installUpdate
	};
}

export type SoftwareUpdateStateController = ReturnType<typeof createUpdateState>;
