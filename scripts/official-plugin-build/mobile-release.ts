import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { previousReleaseTag } from '../release-notes.ts';

export type GhRunner = (args: string[]) => string;

export interface GhReleaseView {
	isDraft: boolean;
	assets: { name: string }[];
}

export const fileSha256 = (file: string) =>
	createHash('sha256').update(readFileSync(file)).digest('hex');

export function createGhClient(repository: string): GhRunner {
	return (args) =>
		execFileSync('gh', [...args, '--repo', repository], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe']
		});
}

export function viewGhRelease<T = GhReleaseView>(
	gh: GhRunner,
	tag: string,
	fields: string
): T | undefined {
	try {
		return JSON.parse(gh(['release', 'view', tag, '--json', fields])) as T;
	} catch (error) {
		if (String((error as { stderr?: unknown }).stderr).includes('release not found'))
			return undefined;
		throw error;
	}
}

export function resolvePreviousPublishedTag(gh: GhRunner, tag: string): string | undefined {
	const releases = JSON.parse(
		gh(['release', 'list', '--limit', '100', '--json', 'tagName,isDraft,isPrerelease'])
	) as { tagName: string; isDraft: boolean; isPrerelease: boolean }[];
	return previousReleaseTag(
		releases.filter((r) => !r.isDraft && !r.isPrerelease).map((r) => r.tagName),
		tag
	);
}

export function stagePlatformRelease<T extends { release: { tagName: string } }>(options: {
	history: string;
	site: string;
	platformDir: string;
	label: string;
	release: T;
	validate: (release: T) => void;
	compareDesc: (a: T, b: T) => number;
}): void {
	const { history, site, platformDir, label, release, validate, compareDesc } = options;
	validate(release);
	const directory = resolve(history, `${platformDir}/releases`);
	mkdirSync(directory, { recursive: true });
	const record = resolve(directory, `${release.release.tagName}.json`);
	const json = JSON.stringify(release, null, '\t') + '\n';
	if (existsSync(record) && readFileSync(record, 'utf8') !== json)
		throw new Error(`Immutable ${label} release conflict`);
	writeFileSync(record, json);
	const releases = readdirSync(directory).map(
		(file) => JSON.parse(readFileSync(resolve(directory, file), 'utf8')) as T
	);
	releases.sort(compareDesc);
	validate(releases[0]);
	writeFileSync(
		resolve(history, `${platformDir}/stable.json`),
		JSON.stringify(releases[0], null, '\t') + '\n'
	);
	cpSync(resolve(history, platformDir), resolve(site, platformDir), { recursive: true });
}

export function uploadReleaseAssets(options: {
	gh: GhRunner;
	tag: string;
	directory: string;
	uploadFiles: string[];
	existing: GhReleaseView | undefined;
	tempDir: string;
	conflictPrefix: string;
	incompleteMessage: string;
	disallowUploadOnPublishedMessage?: string;
	notesPathForPublish?: string;
}): void {
	const {
		gh,
		tag,
		directory,
		uploadFiles,
		existing,
		tempDir,
		conflictPrefix,
		incompleteMessage,
		disallowUploadOnPublishedMessage,
		notesPathForPublish
	} = options;
	for (const file of uploadFiles) {
		if (existing?.assets.some((asset) => asset.name === file)) {
			gh(['release', 'download', tag, '--pattern', file, '--dir', tempDir]);
			if (fileSha256(resolve(tempDir, file)) !== fileSha256(resolve(directory, file)))
				throw new Error(`${conflictPrefix}: ${file}`);
		} else {
			if (disallowUploadOnPublishedMessage && existing && !existing.isDraft)
				throw new Error(disallowUploadOnPublishedMessage);
			gh(['release', 'upload', tag, resolve(directory, file)]);
		}
	}
	const complete = JSON.parse(
		gh(['release', 'view', tag, '--json', 'isDraft,assets'])
	) as GhReleaseView;
	if (uploadFiles.some((file) => !complete.assets.some((asset) => asset.name === file)))
		throw new Error(incompleteMessage);
	if (complete.isDraft) {
		const editArgs = ['release', 'edit', tag];
		if (notesPathForPublish) editArgs.push('--notes-file', notesPathForPublish);
		editArgs.push('--draft=false', '--latest=false');
		gh(editArgs);
	}
}

export async function retrySmoke(
	fn: () => Promise<void>,
	maxAttempts = 12,
	delayMs = 5000
): Promise<void> {
	for (let attempt = 0; ; attempt++) {
		try {
			await fn();
			return;
		} catch (error) {
			if (attempt >= maxAttempts - 1) throw error;
			await new Promise((done) => setTimeout(done, delayMs));
		}
	}
}
