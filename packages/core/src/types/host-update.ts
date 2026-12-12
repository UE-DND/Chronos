import { isBareHttpsUrl } from '../hosts/url-policy.ts';
import { isGitCommitHash, isSha256Hex } from '../validation/hash.ts';

export interface HostBuildIdentity {
	version: string;
	buildId: string;
	sourceCommit: string;
	profileId: string;
	deploymentId: string;
	target: 'pages' | 'vercel' | 'cloudflare' | 'mobile';
}

export interface HostRelease {
	tagName: string;
	name: string;
	publishedAt: string;
	body: string;
}

export interface WebHostUpdate {
	formatVersion: 1;
	host: HostBuildIdentity;
	release: HostRelease;
	requiredPluginIds: string[];
	pluginCatalogUrl: string;
}

interface MobileProfileUpdateBase {
	host: HostBuildIdentity;
	sha256: string;
	sizeBytes: number;
	pluginCatalogUrl: string;
}

export interface AndroidProfileUpdate extends MobileProfileUpdateBase {
	apkUrl: string;
}

export interface AndroidStableUpdate {
	formatVersion: 1;
	release: HostRelease;
	packageId: string;
	versionCode: number;
	signingCertificateSha256: string;
	profiles: Record<string, AndroidProfileUpdate>;
}

export interface SelectedAndroidUpdate extends AndroidProfileUpdate {
	release: HostRelease;
	packageId: string;
	versionCode: number;
	signingCertificateSha256: string;
}

export const OFFICIAL_IOS_BUNDLE_ID = 'org.uednd.chronos';

export interface IosProfileUpdate extends MobileProfileUpdateBase {
	ipaUrl: string;
	minimumOsVersion: string;
}

export interface IosStableUpdate {
	formatVersion: 1;
	release: HostRelease;
	bundleId: string;
	profiles: Record<string, IosProfileUpdate>;
}

export interface SelectedIosUpdate extends IosProfileUpdate {
	release: HostRelease;
	bundleId: string;
}

export class IosUpdateRejected extends Error {
	readonly code: 'bundle_mismatch' | 'profile_unavailable' | 'invalid_artifact' | 'os_too_old';

	constructor(code: IosUpdateRejected['code']) {
		super(code);
		this.name = 'IosUpdateRejected';
		this.code = code;
	}
}

const HOST_TARGETS = new Set<HostBuildIdentity['target']>([
	'pages',
	'vercel',
	'cloudflare',
	'mobile'
]);
const HOST_VERSION = /^\d+\.\d+\.\d+$/;
const DOTTED_PART = /^(0|[1-9]\d*)$/;

export function androidVersionCode(version: string): number {
	const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version);
	if (!match) throw new Error('Android updates require a stable version');
	const [major, minor, patch] = match.slice(1).map(Number);
	const code = major * 1_000_000 + minor * 1_000 + patch;
	if (minor > 999 || patch > 999 || code < 1 || code > 2_100_000_000)
		throw new Error('Invalid Android versionCode');
	return code;
}

function assertHostReleaseAndCatalog(
	host: HostBuildIdentity | null | undefined,
	release: HostRelease | null | undefined,
	pluginCatalogUrl: string
): void {
	if (
		!host ||
		!HOST_VERSION.test(host.version) ||
		!isSha256Hex(host.buildId) ||
		!isGitCommitHash(host.sourceCommit) ||
		!host.profileId ||
		!host.deploymentId ||
		!HOST_TARGETS.has(host.target)
	)
		throw new Error('Invalid host build identity');
	if (
		!release ||
		release.tagName !== `v${host.version}` ||
		typeof release.name !== 'string' ||
		typeof release.body !== 'string' ||
		typeof release.publishedAt !== 'string'
	)
		throw new Error('Conflicting release identity');
	const parsed = new URL(pluginCatalogUrl);
	if (
		!isBareHttpsUrl(parsed) ||
		!parsed.pathname.endsWith(`/plugins/releases/${host.version}/catalog.json`)
	)
		throw new Error('Plugin catalog must be pinned to the release');
}

function pinnedGithubReleasePath(
	profileId: string,
	version: string,
	tagName: string,
	ext: 'apk' | 'ipa'
): string {
	const flavor = profileId.replace(/^chronos-/, '');
	return `/UE-DND/Chronos/releases/download/${tagName}/Chronos-${flavor}-${version}.${ext}`;
}

function isValidMobileArtifactBase(entry: MobileProfileUpdateBase, profileId: string): boolean {
	return (
		entry.host.target === 'mobile' &&
		entry.host.profileId === profileId &&
		isSha256Hex(entry.sha256) &&
		Number.isSafeInteger(entry.sizeBytes) &&
		entry.sizeBytes >= 1
	);
}

export function validateWebUpdate(value: unknown, current: HostBuildIdentity): WebHostUpdate {
	const update = value as WebHostUpdate;
	if (update?.formatVersion !== 1) throw new Error('Invalid Web update descriptor');
	assertHostReleaseAndCatalog(update.host, update.release, update.pluginCatalogUrl);
	const { host, requiredPluginIds } = update;
	const uniqueIds =
		Array.isArray(requiredPluginIds) &&
		requiredPluginIds.every((id) => typeof id === 'string') &&
		new Set(requiredPluginIds).size === requiredPluginIds.length;
	if (
		host.target === 'mobile' ||
		host.target !== current.target ||
		host.profileId !== current.profileId ||
		host.deploymentId !== current.deploymentId ||
		!uniqueIds
	)
		throw new Error('Web update does not match this installation');
	return update;
}

export function selectAndroidUpdate(
	value: unknown,
	profileId: string,
	packageId: string,
	certificate: string
): SelectedAndroidUpdate {
	const update = value as AndroidStableUpdate;
	if (
		update?.formatVersion !== 1 ||
		update.packageId !== packageId ||
		!isSha256Hex(certificate) ||
		update.signingCertificateSha256 !== certificate
	)
		throw new Error('Android package or signing identity mismatch');
	const entry = update.profiles?.[profileId];
	if (!entry) throw new Error('Android profile update unavailable');
	assertHostReleaseAndCatalog(entry.host, update.release, entry.pluginCatalogUrl);
	const apk = new URL(entry.apkUrl);
	const expectedPath = pinnedGithubReleasePath(
		profileId,
		entry.host.version,
		update.release.tagName,
		'apk'
	);
	if (
		!isValidMobileArtifactBase(entry, profileId) ||
		update.versionCode !== androidVersionCode(entry.host.version) ||
		!isBareHttpsUrl(apk) ||
		apk.hostname !== 'github.com' ||
		Boolean(apk.port) ||
		apk.pathname !== expectedPath
	)
		throw new Error('Invalid pinned Android artifact');
	return {
		...entry,
		release: update.release,
		versionCode: update.versionCode,
		packageId: update.packageId,
		signingCertificateSha256: update.signingCertificateSha256
	};
}

export function pinnedIosIpaUrl(profileId: string, version: string, tagName: string): string {
	return `https://github.com${pinnedGithubReleasePath(profileId, version, tagName, 'ipa')}`;
}

/** Compares dotted iOS versions; missing patch components count as zero. */
export function compareIosVersions(left: string, right: string): number {
	const parse = (value: string): number[] | undefined => {
		const parts = value.split('.');
		if (parts.length < 2 || parts.length > 3 || parts.some((p) => !DOTTED_PART.test(p)))
			return undefined;
		return [...parts.map(Number), 0, 0].slice(0, 3);
	};
	const a = parse(left);
	const b = parse(right);
	if (!a || !b) return Number.NaN;
	for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] - b[i];
	return 0;
}

export function iosVersionAtLeast(installed: string, minimum: string): boolean {
	const comparison = compareIosVersions(installed, minimum);
	return Number.isFinite(comparison) && comparison >= 0;
}

export function selectIosUpdate(
	value: unknown,
	profileId: string,
	bundleId: string,
	installedOsVersion?: string
): SelectedIosUpdate {
	if (bundleId !== OFFICIAL_IOS_BUNDLE_ID) throw new IosUpdateRejected('bundle_mismatch');
	const update = value as IosStableUpdate;
	if (update?.formatVersion !== 1 || update.bundleId !== OFFICIAL_IOS_BUNDLE_ID)
		throw new IosUpdateRejected('invalid_artifact');
	const entry = update.profiles?.[profileId];
	if (!entry) throw new IosUpdateRejected('profile_unavailable');
	try {
		assertHostReleaseAndCatalog(entry.host, update.release, entry.pluginCatalogUrl);
	} catch {
		throw new IosUpdateRejected('invalid_artifact');
	}
	if (
		!isValidMobileArtifactBase(entry, profileId) ||
		!iosVersionAtLeast(entry.minimumOsVersion, '17.4') ||
		entry.ipaUrl !== pinnedIosIpaUrl(profileId, entry.host.version, update.release.tagName)
	)
		throw new IosUpdateRejected('invalid_artifact');
	if (
		installedOsVersion !== undefined &&
		!iosVersionAtLeast(installedOsVersion, entry.minimumOsVersion)
	)
		throw new IosUpdateRejected('os_too_old');
	return { ...entry, release: update.release, bundleId: OFFICIAL_IOS_BUNDLE_ID };
}
