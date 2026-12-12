import { renderGitHubReleaseNotes } from '../release-notes.ts';
import { assertReleaseContent } from '../../apps/web/src/lib/content/releases/release.ts';
import { createHostIdentity } from '../../apps/web/scripts/build-config/host-identity.ts';
import {
	mkdirSync,
	mkdtempDisposableSync,
	readFileSync,
	readdirSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	androidVersionCode,
	selectAndroidUpdate,
	type AndroidStableUpdate,
	type AndroidProfileUpdate,
	type IosStableUpdate,
	type WebHostUpdate
} from '../../packages/core/src/types/host-update.ts';
import { isSha256Hex } from '../../packages/core/src/validation/hash.ts';
import { MOBILE_PROFILES, mobileArtifactBaseName } from './mobile-profiles.ts';
import {
	createGhClient,
	fileSha256,
	resolvePreviousPublishedTag,
	retrySmoke,
	stagePlatformRelease,
	uploadReleaseAssets,
	viewGhRelease
} from './mobile-release.ts';

export const ANDROID_PROFILES = MOBILE_PROFILES;

export function androidArtifactBaseName(profileId: string, version: string): string {
	return mobileArtifactBaseName(profileId, version);
}

export function inspectAndroidArtifact(
	apk: string,
	descriptor: WebHostUpdate,
	certificate: string
): AndroidProfileUpdate {
	if (
		descriptor.host.target !== 'mobile' ||
		!ANDROID_PROFILES.includes(descriptor.host.profileId as (typeof ANDROID_PROFILES)[number])
	)
		throw new Error('Invalid Android host descriptor');
	const { profileId, version } = descriptor.host;
	if (!isSha256Hex(certificate)) throw new Error('Invalid signing certificate');
	const baseName = androidArtifactBaseName(profileId, version);
	return {
		host: descriptor.host,
		apkUrl: `https://github.com/UE-DND/Chronos/releases/download/v${version}/${baseName}.apk`,
		sha256: fileSha256(apk),
		sizeBytes: readFileSync(apk).byteLength,
		pluginCatalogUrl: descriptor.pluginCatalogUrl
	};
}

export function validateAndroidRelease(release: AndroidStableUpdate): void {
	if (
		JSON.stringify(Object.keys(release.profiles).sort()) !==
		JSON.stringify([...ANDROID_PROFILES].sort())
	)
		throw new Error('Every Android profile must be ready');
	let commit: string | undefined;
	for (const id of ANDROID_PROFILES) {
		const entry = selectAndroidUpdate(
			release,
			id,
			'org.uednd.chronos',
			release.signingCertificateSha256
		);
		if (commit && commit !== entry.host.sourceCommit)
			throw new Error('Mixed Android source commits');
		commit = entry.host.sourceCommit;
	}
}

export function collectAndroidRelease(directory: string): AndroidStableUpdate {
	const artifacts = ANDROID_PROFILES.map((id) => {
		const flavor = id.replace(/^chronos-/, '');
		const files = readdirSync(directory).filter((file) =>
			new RegExp(`^Chronos-${flavor}-\\d+\\.\\d+\\.\\d+\\.json$`).test(file)
		);
		if (files.length !== 1) throw new Error(`Expected one artifact record for ${id}`);
		const metadata = JSON.parse(readFileSync(resolve(directory, files[0]), 'utf8')) as {
			entry: AndroidProfileUpdate;
			release: AndroidStableUpdate['release'];
			certificate: string;
		};
		const apk = resolve(directory, files[0].replace(/\.json$/, '.apk'));
		if (
			fileSha256(apk) !== metadata.entry.sha256 ||
			readFileSync(apk).byteLength !== metadata.entry.sizeBytes
		)
			throw new Error('APK integrity mismatch');
		return metadata;
	});
	const first = artifacts[0];
	if (
		artifacts.some(
			(item) =>
				item.certificate !== first.certificate ||
				JSON.stringify(item.release) !== JSON.stringify(first.release)
		)
	)
		throw new Error('Conflicting Android release metadata');
	const release: AndroidStableUpdate = {
		formatVersion: 1,
		release: first.release,
		packageId: 'org.uednd.chronos',
		versionCode: androidVersionCode(first.entry.host.version),
		signingCertificateSha256: first.certificate,
		profiles: Object.fromEntries(artifacts.map((item) => [item.entry.host.profileId, item.entry]))
	};
	validateAndroidRelease(release);
	return release;
}

export function stageAndroidRelease(
	history: string,
	site: string,
	release: AndroidStableUpdate
): void {
	stagePlatformRelease({
		history,
		site,
		platformDir: 'android',
		label: 'Android',
		release,
		validate: validateAndroidRelease,
		compareDesc: (a, b) => b.versionCode - a.versionCode
	});
}

export async function smokeAndroidFeed(
	base: string,
	expected: AndroidStableUpdate,
	website: WebHostUpdate
): Promise<void> {
	const readJson = async (path: string) => {
		const response = await fetch(new URL(path, base), { cache: 'no-store' });
		if (!response.ok) throw new Error(`Published update resource unavailable: ${path}`);
		return response.json();
	};
	const feed = (await readJson('android/stable.json')) as AndroidStableUpdate;
	validateAndroidRelease(feed);
	if (feed.versionCode < expected.versionCode) throw new Error('Android feed has not advanced');
	const deployed = (await readJson('version.json')) as WebHostUpdate;
	if (JSON.stringify(deployed.host) !== JSON.stringify(website.host))
		throw new Error('Android feed publication changed the website build');
	for (const entry of Object.values(feed.profiles)) {
		const response = await fetch(entry.apkUrl, { method: 'HEAD', redirect: 'follow' });
		if (!response.ok) throw new Error('Ready feed points to an unavailable APK');
		const length = response.headers.get('content-length');
		if (length && Number(length) !== entry.sizeBytes)
			throw new Error('Published APK size mismatch');
		const catalog = await fetch(entry.pluginCatalogUrl, { cache: 'no-store' });
		if (!catalog.ok) throw new Error('Ready feed plugin catalog unavailable');
	}
}

export function reuseAndroidArtifact(
	directory: string,
	repository: string,
	tag: string,
	profileId: string,
	commit: string,
	certificate: string,
	expectedBuildId: string
): boolean {
	const gh = createGhClient(repository);
	const release = viewGhRelease<{ assets: { name: string }[] }>(gh, tag, 'assets');
	if (!release) return false;
	const baseName = androidArtifactBaseName(profileId, tag.slice(1));
	const apkName = `${baseName}.apk`;
	const metadataName = `${baseName}.json`;
	const hasApk = release.assets.some((asset) => asset.name === apkName);
	const hasMetadata = release.assets.some((asset) => asset.name === metadataName);
	if (!hasApk && !hasMetadata) return false;
	if (!hasApk || !hasMetadata)
		throw new Error(
			'Partial Android artifact upload; reuse the original CI artifact to repair the draft'
		);
	mkdirSync(directory, { recursive: true });
	for (const file of [apkName, metadataName])
		gh(['release', 'download', tag, '--pattern', file, '--dir', directory]);
	const metadata = JSON.parse(readFileSync(resolve(directory, metadataName), 'utf8')) as {
		certificate: string;
		entry: { host: { sourceCommit: string; buildId: string; profileId: string }; sha256: string };
	};
	const host = metadata.entry.host;
	if (
		host.sourceCommit !== commit ||
		host.buildId !== expectedBuildId ||
		host.profileId !== profileId ||
		metadata.certificate !== certificate ||
		metadata.entry.sha256 !== fileSha256(resolve(directory, apkName))
	)
		throw new Error('Existing Android artifact identity mismatch');
	return true;
}

/** Reuse an existing draft or published artifact only when its bytes exactly match. */
export function publishAndroidRelease(
	directory: string,
	repository: string,
	iosRelease?: IosStableUpdate
): AndroidStableUpdate {
	const release = collectAndroidRelease(directory);
	assertReleaseContent(release.release);
	const tag = release.release.tagName;
	const gh = createGhClient(repository);
	const existing = viewGhRelease(gh, tag, 'isDraft,assets');
	using temporary = mkdtempDisposableSync(resolve(tmpdir(), 'chronos-release-'));
	const notesPath = resolve(temporary.path, 'notes.md');
	if (!existing || existing.isDraft) {
		const previous = resolvePreviousPublishedTag(gh, tag);
		writeFileSync(notesPath, renderGitHubReleaseNotes(release, repository, previous, iosRelease));
		if (!existing)
			gh([
				'release',
				'create',
				tag,
				'--draft',
				'--verify-tag',
				'--title',
				release.release.name,
				'--notes-file',
				notesPath
			]);
	}
	const artifactFiles = readdirSync(directory).filter((file) => /\.(apk|json)$/.test(file));
	const checksumEntries = artifactFiles
		.slice()
		.sort()
		.map((file) => `${fileSha256(resolve(directory, file))}  ${file}\n`);
	writeFileSync(resolve(directory, 'SHA256SUMS'), checksumEntries.join(''));
	uploadReleaseAssets({
		gh,
		tag,
		directory,
		uploadFiles: [...artifactFiles, 'SHA256SUMS'],
		existing,
		tempDir: temporary.path,
		conflictPrefix: 'Published artifact conflict',
		incompleteMessage: 'Release upload incomplete',
		disallowUploadOnPublishedMessage:
			'A published release cannot be repaired by replacing APK assets',
		notesPathForPublish: notesPath
	});
	return release;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const [command, ...args] = process.argv.slice(2);
	if (command === 'inspect' && args.length === 3) {
		const descriptor = JSON.parse(readFileSync(args[1], 'utf8')) as WebHostUpdate;
		const entry = inspectAndroidArtifact(args[0], descriptor, args[2]);
		writeFileSync(
			args[0].replace(/\.apk$/, '.json'),
			JSON.stringify({ entry, release: descriptor.release, certificate: args[2] }, null, '\t') +
				'\n'
		);
	} else if (command === 'reuse' && args.length === 6) {
		const reused = reuseAndroidArtifact(
			args[0],
			args[1],
			args[2],
			args[3],
			args[4],
			args[5],
			createHostIdentity(process.cwd()).buildId
		);
		if (process.env.GITHUB_OUTPUT)
			writeFileSync(process.env.GITHUB_OUTPUT, `reused=${reused}\n`, { flag: 'a' });
	} else if (command === 'publish' && (args.length === 3 || args.length === 4)) {
		const iosRelease = args[3]
			? (JSON.parse(readFileSync(args[3], 'utf8')) as IosStableUpdate)
			: undefined;
		writeFileSync(
			args[2],
			JSON.stringify(publishAndroidRelease(args[0], args[1], iosRelease), null, '\t') + '\n'
		);
	} else if (command === 'stage' && args.length === 3) {
		stageAndroidRelease(args[0], args[1], JSON.parse(readFileSync(args[2], 'utf8')));
	} else if (command === 'smoke' && args.length === 3) {
		await retrySmoke(() =>
			smokeAndroidFeed(
				args[0],
				JSON.parse(readFileSync(args[1], 'utf8')),
				JSON.parse(readFileSync(args[2], 'utf8'))
			)
		);
	} else {
		throw new Error(
			'Usage: android-release.ts inspect <apk> <host-version.json> <certificate> | reuse <artifacts> <repository> <tag> <profile> <commit> <certificate> | publish <artifacts> <repository> <record> | stage <history> <site> <record> | smoke <website-base> <android-record> <web-descriptor>'
		);
	}
}
