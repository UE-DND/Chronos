import { AppError, failure, success, type AppResult } from '@chronos/core';
import { compareReleaseVersions, parseFrontmatter, type Release } from './release';

export interface ReleaseCatalog {
	listReleases(): Promise<AppResult<Release[]>>;
	getRelease(tag: string): Promise<AppResult<Release>>;
}

const RELEASE_FILES = import.meta.glob<string>('./entries/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

export function createLocalReleaseCatalog(): ReleaseCatalog {
	const releases: Record<string, Release> = {};
	for (const [path, raw] of Object.entries(RELEASE_FILES)) {
		const tagName = path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/, '');
		const { name, publishedAt, platforms, body } = parseFrontmatter(raw);
		releases[tagName] = {
			tagName,
			name: name ?? '',
			publishedAt: publishedAt ?? '',
			...(platforms ? { platforms } : {}),
			body
		};
	}
	return {
		async getRelease(tag) {
			return releases[tag]
				? success(releases[tag])
				: failure(AppError.dataFormat(`未找到 ${tag} 的本地发布记录`));
		},
		async listReleases() {
			return success(
				Object.values(releases).sort((a, b) => compareReleaseVersions(b.tagName, a.tagName))
			);
		}
	};
}
