import { parseColorThemeJson, type ChronosEngine, type PluginManifest } from '@chronos/core';
import { validateImage } from '#lib/wallpaper/validate-image.ts';
import { resolveManifestAssetUrl, resolveManifestForDownload } from './manifest-url';
import { assertOfficialManifestVersion } from './market-config';
import {
	PLUGIN_ASSET_SPECS,
	type OfficialPluginAssets,
	type InstalledOfficialPluginRecord,
	type PluginHotUpdate
} from './official-plugin-types';

export interface AssetDownloadOptions {
	signal?: AbortSignal;
	onProgress?: (progress: {
		stage: 'downloading' | 'verifying';
		percent: number;
		label?: string;
	}) => void;
}

// Each replacement owns a complete resource set, including removal of obsolete assets.
export function installationAssets(id: string, assets: OfficialPluginAssets) {
	return {
		code: assets.code ?? null,
		colorsJson: assets.colorsJson ?? null,
		iconThemeJson: assets.iconThemeJson ?? null,
		cssCode: assets.cssCode ?? null,
		wallpaperAssetId: assets.wallpaper ? `theme:${id}:${crypto.randomUUID()}` : undefined,
		wallpaperBlob: assets.wallpaper
	};
}

export class OfficialPluginAssetPipeline {
	constructor(private readonly engine: ChronosEngine) {}

	async prepareHotUpdate(
		existing: InstalledOfficialPluginRecord,
		data: PluginHotUpdate,
		hostVersion: string,
		signal: AbortSignal
	): Promise<InstalledOfficialPluginRecord> {
		signal.throwIfAborted();
		const isTheme = data.type === 'theme' || existing.manifest.type === 'theme';
		const manifest = data.manifest
			? ({
					...existing.manifest,
					...data.manifest,
					id: existing.manifest.id,
					allowedDomains: data.manifest.allowedDomains,
					capabilities: data.manifest.capabilities
				} as PluginManifest)
			: { ...existing.manifest };
		const assets = {
			code: data.code,
			cssCode: data.cssCode,
			colorsJson: isTheme ? data.colorsJson : null,
			iconThemeJson: isTheme ? data.iconThemeJson : null
		};
		await Promise.all(
			PLUGIN_ASSET_SPECS.map(async ({ urlField, hashField, recordField }) => {
				const content = assets[recordField];
				if (content) manifest[hashField] = await this.engine.runtime.sha256(content);
				else {
					delete manifest[urlField];
					delete manifest[hashField];
				}
			})
		);
		signal.throwIfAborted();
		assertOfficialManifestVersion(manifest, existing.manifestUrl, hostVersion);
		const resolved = resolveManifestForDownload(manifest, existing.manifestUrl);
		const wallpaper = await this.downloadThemeWallpaper(
			assets.colorsJson,
			resolved.colorsUrl,
			signal
		);
		signal.throwIfAborted();
		return { ...existing, manifest, ...installationAssets(manifest.id, { ...assets, wallpaper }) };
	}

	async download(
		manifest: PluginManifest,
		manifestUrl?: string,
		options?: AssetDownloadOptions
	): Promise<OfficialPluginAssets> {
		const resolved = resolveManifestForDownload(manifest, manifestUrl);
		const assets: OfficialPluginAssets = {
			code: null,
			colorsJson: null,
			iconThemeJson: null,
			cssCode: null
		};
		let percent = 0;
		const reportProgress: NonNullable<AssetDownloadOptions['onProgress']> = (progress) => {
			percent = Math.max(percent, progress.percent);
			options?.onProgress?.({ ...progress, percent });
		};

		const specs = PLUGIN_ASSET_SPECS.filter(
			(spec) =>
				Boolean(resolved[spec.urlField]) &&
				(spec.urlField !== 'cssUrl' || Boolean(resolved.bundleUrl))
		);
		const total = specs.length || 1;
		for (let i = 0; i < specs.length; i++) {
			options?.signal?.throwIfAborted();
			const spec = specs[i];
			assets[spec.recordField] = await this.downloadTextAsset(
				resolved[spec.urlField]!,
				resolved[spec.hashField],
				spec.label,
				options?.signal,
				(progress) =>
					reportProgress({
						stage: progress.stage,
						percent: Math.round(((i + progress.percent / 100) / total) * 70),
						label: spec.label
					})
			);
		}

		options?.signal?.throwIfAborted();
		const wallpaper = await this.downloadThemeWallpaper(
			assets.colorsJson ?? null,
			resolved.colorsUrl,
			options?.signal,
			options?.onProgress
				? (progress) =>
						reportProgress({
							...progress,
							percent: Math.round(70 + (progress.percent / 100) * 15)
						})
				: undefined
		);
		reportProgress({ stage: 'verifying', percent: 85 });
		return { ...assets, ...(wallpaper ? { wallpaper } : {}) };
	}

	async downloadThemeWallpaper(
		colorsJson: string | null,
		colorsUrl?: string,
		signal?: AbortSignal,
		onProgress?: AssetDownloadOptions['onProgress']
	): Promise<Blob | undefined> {
		if (!colorsJson) return undefined;
		const raw = JSON.parse(colorsJson);
		if (!raw.wallpaper) return undefined;
		const asset = parseColorThemeJson(raw).wallpaper!;
		if (!colorsUrl) throw new Error('Theme wallpaper requires a colors URL');
		const url = resolveManifestAssetUrl(colorsUrl, asset.url);
		const bytes = await this.fetchVerified(
			withIntegrityBust(url, asset.sha256),
			asset.sha256,
			'wallpaper',
			async (response) => {
				let downloadPercent = 0;
				return response.bytes(
					onProgress
						? ({ receivedBytes, totalBytes }) => {
								downloadPercent = Math.max(
									downloadPercent,
									totalBytes ? Math.min(90, (receivedBytes / totalBytes) * 90) : 0
								);
								onProgress({ stage: 'downloading', percent: downloadPercent, label: 'wallpaper' });
							}
						: undefined
				);
			},
			{
				signal,
				onProgress,
				verifyPercent: 90,
				httpError: 'Failed to download theme wallpaper',
				integrityError: () => 'Theme wallpaper integrity check failed'
			}
		);
		const blob = new Blob([new Uint8Array(bytes)]);
		onProgress?.({ stage: 'verifying', percent: 95, label: 'wallpaper' });
		await validateImage(blob, signal);
		signal?.throwIfAborted();
		onProgress?.({ stage: 'verifying', percent: 100, label: 'wallpaper' });
		return blob;
	}

	private async downloadTextAsset(
		url: string,
		expectedSha256: string | undefined,
		label = 'asset',
		signal?: AbortSignal,
		onProgress?: AssetDownloadOptions['onProgress']
	): Promise<string> {
		const requestUrl = withIntegrityBust(url, expectedSha256);
		const run = (cache?: 'reload') =>
			this.fetchVerified(requestUrl, expectedSha256, label, (res) => res.text(), {
				signal,
				onProgress,
				cache,
				verifyPercent: 85,
				completeVerify: true,
				httpError: `Failed to download plugin ${label} from ${url}`,
				integrityError: (hash) =>
					`Plugin ${label} integrity check failed. Expected ${expectedSha256}, got ${hash}`
			});
		try {
			return await run();
		} catch (err) {
			if (!isIntegrityMismatch(err) || requestUrl === url) throw err;
			// Even a hash-specific URL may have cached corrupt bytes; refresh it once.
			return run('reload');
		}
	}

	private async fetchVerified<T extends string | Uint8Array>(
		requestUrl: string,
		expectedSha256: string | undefined,
		label: string,
		readBody: (response: Awaited<ReturnType<ChronosEngine['http']['request']>>) => Promise<T>,
		options: {
			signal?: AbortSignal;
			onProgress?: AssetDownloadOptions['onProgress'];
			cache?: 'reload';
			verifyPercent: number;
			completeVerify?: boolean;
			httpError: string;
			integrityError: (hash: string) => string;
		}
	): Promise<T> {
		const { signal, onProgress } = options;
		signal?.throwIfAborted();
		onProgress?.({ stage: 'downloading', percent: 0, label });
		const response = await this.engine.http.request(requestUrl, {
			method: 'GET',
			timeoutMs: 20_000,
			signal,
			...(options.cache ? { cache: options.cache } : {})
		});
		if (!response.ok) throw new Error(options.httpError);
		const body = await readBody(response);
		signal?.throwIfAborted();
		if (expectedSha256) {
			onProgress?.({ stage: 'verifying', percent: options.verifyPercent, label });
			const hash = await this.engine.runtime.sha256(body);
			signal?.throwIfAborted();
			if (hash.toLowerCase() !== expectedSha256.toLowerCase()) {
				throw new Error(options.integrityError(hash));
			}
		}
		if (options.completeVerify) onProgress?.({ stage: 'verifying', percent: 100, label });
		return body;
	}
}

/**
 * Appends a content-hash query so each asset version is a distinct cache key.
 * Plugin bundle URLs are stable across releases; without this a stale
 * ServiceWorker/middleware cache can pin old bytes under the new sha.
 */
function withIntegrityBust(url: string, sha256: string | undefined): string {
	if (!sha256) return url;
	return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(sha256.slice(0, 16))}`;
}

function isIntegrityMismatch(err: unknown): boolean {
	return err instanceof Error && /integrity check failed/.test(err.message);
}
