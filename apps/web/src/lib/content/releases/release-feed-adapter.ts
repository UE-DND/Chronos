import { getHostPlatform } from '#lib/platform/host-platform.ts';
import { staticPath } from '#lib/config/static-path.ts';
import {
	AppError,
	IosUpdateRejected,
	OFFICIAL_IOS_BUNDLE_ID,
	failure,
	success,
	validateWebUpdate,
	selectAndroidUpdate,
	selectIosUpdate,
	type AppResult
} from '@chronos/core';
import type { ReleaseCatalog } from './local-catalog';
import { HOST_BUILD, ANDROID_SIGNING_CERTIFICATE } from '#lib/config/app-meta.ts';
import { type Release } from './release';

export interface ReleaseFeedAdapter {
	fetchLatestRelease(): Promise<AppResult<Release>>;
}

export type ReleaseFeedKind = 'web' | 'android' | 'ios';

const FEED_MESSAGES: Record<
	ReleaseFeedKind,
	{ missing: string; invalid: string; insecure: string; notFound: string }
> = {
	ios: {
		missing: 'about.update.ios.feedMissing',
		invalid: 'about.update.ios.feedInvalid',
		insecure: 'about.update.ios.feedInsecure',
		notFound: 'about.update.ios.feedNotFound'
	},
	android: {
		missing: '未配置 Android 版本检查地址',
		invalid: 'Android 版本检查地址无效',
		insecure: 'Android 版本检查地址必须使用 HTTPS',
		notFound: '未在服务器找到版本发布记录'
	},
	web: {
		missing: '未配置版本检查地址',
		invalid: '版本检查地址无效',
		insecure: '版本检查地址必须使用 HTTPS',
		notFound: '未在服务器找到版本发布记录'
	}
};

const IOS_REJECT_MESSAGES: Record<string, string> = {
	bundle_mismatch: 'about.update.ios.bundleMismatch',
	profile_unavailable: 'about.update.ios.unavailable',
	os_too_old: 'about.update.ios.osTooOld'
};

export async function fetchLatestProjectRelease(
	fetchFn: typeof fetch = fetch,
	versionUrl = staticPath('version.json'),
	kind: ReleaseFeedKind = 'web'
): Promise<AppResult<Release>> {
	const abortController = new AbortController();
	const timeout = setTimeout(() => abortController.abort(), 8000);
	try {
		const response = await fetchFn(`${versionUrl}?t=${Date.now()}`, {
			cache: 'no-store',
			signal: abortController.signal
		});

		if (response.status === 404) return failure(AppError.notFound(FEED_MESSAGES[kind].notFound));
		if (!response.ok) return failure(AppError.network(`检查更新失败 (HTTP ${response.status})`));

		const data: unknown = await response.json();
		if (kind === 'android') {
			const readIdentity = getHostPlatform().getAndroidInstallationIdentity;
			if (!readIdentity) throw new Error('Android installation identity unavailable');
			const installed = await readIdentity();
			if (
				installed.version !== HOST_BUILD.version ||
				installed.signingCertificateSha256 !== ANDROID_SIGNING_CERTIFICATE
			) {
				throw new Error('Installed Android identity does not match this build');
			}
			const entry = selectAndroidUpdate(
				data,
				HOST_BUILD.profileId,
				installed.packageId,
				installed.signingCertificateSha256
			);
			return success({
				...entry.release,
				androidUpdate: entry,
				platforms: { android: { updateUrl: entry.apkUrl } }
			});
		}
		if (kind === 'ios') {
			const readIdentity = getHostPlatform().getIosInstallationIdentity;
			if (!readIdentity) throw new Error('iOS installation identity unavailable');
			const installed = await readIdentity();
			if (installed.bundleId !== OFFICIAL_IOS_BUNDLE_ID) {
				return failure(AppError.security('about.update.ios.bundleMismatch'));
			}
			if (installed.version !== HOST_BUILD.version) {
				return failure(AppError.security('about.update.ios.versionMismatch'));
			}
			try {
				const entry = selectIosUpdate(
					data,
					HOST_BUILD.profileId,
					installed.bundleId,
					installed.osVersion
				);
				return success({
					...entry.release,
					iosUpdate: entry,
					platforms: { ios: { updateUrl: entry.ipaUrl } }
				});
			} catch (error) {
				if (error instanceof IosUpdateRejected) {
					return failure(
						AppError.dataFormat(
							IOS_REJECT_MESSAGES[error.code] ?? 'about.update.ios.invalidDescriptor'
						)
					);
				}
				throw error;
			}
		}
		const update = validateWebUpdate(data, HOST_BUILD);
		return success({ ...update.release, hostUpdate: update });
	} catch (error) {
		const message =
			error instanceof Error && error.name === 'AbortError'
				? '检查更新超时，请检查网络连接'
				: error instanceof Error
					? error.message
					: '网络连接异常，无法获取更新信息';
		return failure(AppError.network(message));
	} finally {
		clearTimeout(timeout);
	}
}

export function createReleaseFeedAdapter(
	options: {
		fetchFn?: typeof fetch;
		versionUrl?: string;
		fetchLatestRelease?: () => Promise<AppResult<Release>>;
		localCatalog?: ReleaseCatalog;
		allowLocalFallback?: boolean;
		requireVersionUrl?: boolean;
		feedKind?: ReleaseFeedKind;
	} = {}
): ReleaseFeedAdapter {
	const {
		fetchFn = fetch,
		versionUrl,
		fetchLatestRelease: customFetchRelease,
		allowLocalFallback = true,
		requireVersionUrl = false,
		feedKind = requireVersionUrl ? 'android' : 'web'
	} = options;
	let localCatalog = options.localCatalog;

	return {
		async fetchLatestRelease(): Promise<AppResult<Release>> {
			if (!customFetchRelease && requireVersionUrl) {
				if (!versionUrl?.trim()) return failure(AppError.network(FEED_MESSAGES[feedKind].missing));
				try {
					if (new URL(versionUrl).protocol !== 'https:') {
						return failure(AppError.dataFormat(FEED_MESSAGES[feedKind].insecure));
					}
				} catch {
					return failure(AppError.dataFormat(FEED_MESSAGES[feedKind].invalid));
				}
			}
			const remoteResult = customFetchRelease
				? await customFetchRelease()
				: await fetchLatestProjectRelease(fetchFn, versionUrl, feedKind);
			if (remoteResult.ok || !allowLocalFallback) return remoteResult;

			// Keep historical release notes out of the automatic update check at startup.
			if (!localCatalog) {
				const { createLocalReleaseCatalog } = await import('./local-catalog');
				localCatalog ??= createLocalReleaseCatalog();
			}
			const localResult = await localCatalog.listReleases();
			return localResult.ok && localResult.value.length > 0
				? success(localResult.value[0])
				: remoteResult;
		}
	};
}
