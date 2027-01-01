import { ImageRepository } from '#lib/storage/image-repository.ts';
import type { ChronosEngine, Disposable, PluginCapability, PluginLoadHandle } from '@chronos/core';
import {
	createIconThemeFromJson,
	createThemeFromColorJson,
	ensurePublicSuffixRulesLoaded,
	intersectAllowedDomains,
	isPluginCapability,
	parseColorThemeJson,
	parseIconThemeJson
} from '@chronos/core';
import { loadEsmPluginFromCode } from './plugin-bundle';
import { PLUGIN_ASSET_SPECS, type InstalledOfficialPluginRecord } from './official-plugin-types';

function resolvePluginCapabilities(
	manifestCapabilities: unknown,
	pluginCapabilities: unknown
): PluginCapability[] {
	const granted = Array.isArray(manifestCapabilities)
		? [...new Set(manifestCapabilities.filter(isPluginCapability))]
		: [];
	if (pluginCapabilities === undefined) return granted;
	if (!Array.isArray(pluginCapabilities)) return [];
	const declared = new Set(pluginCapabilities.filter(isPluginCapability));
	return granted.filter((capability) => declared.has(capability));
}

/**
 * Loads/unloads official plugin runtime in the engine.
 * Activation failures clean up partial state and rethrow for upper-layer rollback.
 */
export class OfficialPluginRuntimeActivator {
	private activeHandles = new Map<string, Disposable>();
	private pendingAcceptance = new Map<string, PluginLoadHandle>();
	private styleElements = new Map<string, HTMLStyleElement>();

	constructor(
		private readonly engine: ChronosEngine,
		private readonly getInstalledRecord: (
			pluginId: string
		) => InstalledOfficialPluginRecord | undefined,
		private readonly images = new ImageRepository()
	) {}

	isActive(pluginId: string): boolean {
		return this.activeHandles.has(pluginId);
	}

	private injectCss(pluginId: string, css: string): void {
		if (typeof document === 'undefined') return;
		this.removeCss(pluginId);
		const el = document.createElement('style');
		el.setAttribute('data-plugin-id', pluginId);
		el.textContent = css;
		document.head.appendChild(el);
		this.styleElements.set(pluginId, el);
	}

	private removeCss(pluginId: string): void {
		const el = this.styleElements.get(pluginId);
		if (el) {
			el.remove();
			this.styleElements.delete(pluginId);
		} else if (typeof document !== 'undefined') {
			document.querySelector(`style[data-plugin-id="${pluginId}"]`)?.remove();
		}
	}

	async activate(
		record: InstalledOfficialPluginRecord,
		options?: { deferAcceptance?: boolean }
	): Promise<Disposable> {
		const manifest = record.manifest;
		for (const { urlField, hashField, recordField } of PLUGIN_ASSET_SPECS) {
			const url = manifest[urlField];
			const expected = manifest[hashField];
			const content = record[recordField];
			if (!url && content == null) continue;
			if (
				!url ||
				!content ||
				!expected ||
				(await this.engine.runtime.sha256(content)).toLowerCase() !== expected.toLowerCase()
			) {
				throw new Error('Cached plugin integrity mismatch');
			}
		}
		const parsedColorTheme = record.colorsJson
			? parseColorThemeJson(JSON.parse(record.colorsJson))
			: undefined;
		const staticColorTheme = parsedColorTheme
			? createThemeFromColorJson(parsedColorTheme)
			: undefined;
		const wallpaper = parsedColorTheme?.wallpaper;
		let verifiedWallpaper: Blob | undefined;
		if (record.wallpaperAssetId || wallpaper) {
			const blob =
				record.wallpaperBlob ??
				(record.wallpaperAssetId ? await this.images.get(record.wallpaperAssetId) : undefined);
			if (
				!blob ||
				!wallpaper ||
				(
					await this.engine.runtime.sha256(new Uint8Array(await blob.arrayBuffer()))
				).toLowerCase() !== wallpaper.sha256.toLowerCase()
			) {
				throw new Error('Cached wallpaper integrity mismatch');
			}
			verifiedWallpaper = blob;
		}
		await this.deactivate(manifest.id);

		if (record.cssCode) this.injectCss(manifest.id, record.cssCode);

		const disposables: Disposable[] = [];
		try {
			// Parse all resources before registering either contribution, so invalid icons
			// cannot leave the new color theme registered during an update rollback.
			const iconTheme = record.iconThemeJson
				? createIconThemeFromJson(parseIconThemeJson(JSON.parse(record.iconThemeJson)))
				: undefined;
			if (staticColorTheme && !record.code) {
				disposables.push(
					this.engine.themes.registerTheme(
						{
							...staticColorTheme,
							description: staticColorTheme.description ?? manifest.description,
							...(verifiedWallpaper ? { wallpaper: verifiedWallpaper } : {})
						},
						manifest.id
					)
				);
			}
			if (iconTheme) {
				disposables.push(this.engine.iconThemes.registerIconTheme(iconTheme, manifest.id));
			}

			const instance = await this.activateBundledPlugin(record);
			disposables.push(instance);
			this.pendingAcceptance.set(manifest.id, instance);
			if (record.code && staticColorTheme) {
				const theme = this.engine.themes.getTheme(staticColorTheme.id);
				if (
					!theme ||
					this.engine.slots.resolveOwner('theme.definition', staticColorTheme.id) !== manifest.id ||
					(['light', 'dark'] as const).some(
						(mode) =>
							Object.entries(staticColorTheme.workbenchColors[mode]).some(
								([key, value]) => theme.workbenchColors[mode][key] !== value
							) ||
							Object.keys(theme.workbenchColors[mode]).length !==
								Object.keys(staticColorTheme.workbenchColors[mode]).length
					)
				) {
					throw new Error(
						'ESM theme must register the same colors and identity as its static resource'
					);
				}
				if (verifiedWallpaper || !theme.description) {
					// Preserve ESM behavior while attaching the host-verified offline image and market description.
					disposables.push(
						this.engine.themes.registerTheme(
							{
								...theme,
								description: theme.description ?? manifest.description,
								...(verifiedWallpaper ? { wallpaper: verifiedWallpaper } : {})
							},
							manifest.id
						)
					);
				}
			}

			const composite: Disposable = {
				dispose: () => {
					for (const d of disposables) d.dispose();
				}
			};
			this.activeHandles.set(manifest.id, composite);
			if (!options?.deferAcceptance) this.accept(record);
			return composite;
		} catch (error) {
			for (const d of disposables) d.dispose();
			this.removeCss(manifest.id);
			this.pendingAcceptance.delete(manifest.id);
			this.activeHandles.delete(manifest.id);
			await this.engine.unloadPlugin(manifest.id);
			throw error;
		}
	}

	accept(record: InstalledOfficialPluginRecord): void {
		this.pendingAcceptance.get(record.manifest.id)?.accept(record.revision);
		this.pendingAcceptance.delete(record.manifest.id);
	}

	private async activateBundledPlugin(
		record: InstalledOfficialPluginRecord
	): Promise<PluginLoadHandle> {
		const manifest = record.manifest;
		const plugin = record.code
			? await loadEsmPluginFromCode(record.code)
			: { id: manifest.id, name: manifest.name, version: manifest.version, apply() {} };
		if (plugin.id !== manifest.id) {
			throw new Error(`Plugin id mismatch: manifest "${manifest.id}" vs bundle "${plugin.id}"`);
		}
		if (
			(Array.isArray(manifest.allowedDomains) && manifest.allowedDomains.length > 0) ||
			(Array.isArray(plugin.allowedDomains) && plugin.allowedDomains.length > 0)
		) {
			await ensurePublicSuffixRulesLoaded();
		}
		const allowedDomains = intersectAllowedDomains(
			Array.isArray(manifest.allowedDomains) ? manifest.allowedDomains : [],
			plugin.allowedDomains === undefined
				? undefined
				: Array.isArray(plugin.allowedDomains)
					? plugin.allowedDomains
					: []
		);
		return this.engine.loadPlugin(
			{
				...plugin,
				defaultConfig: { ...plugin.defaultConfig, ...record.initialConfig },
				configSchema: manifest.configSchema ?? plugin.configSchema,
				allowedDomains,
				capabilities: resolvePluginCapabilities(manifest.capabilities, plugin.capabilities)
			},
			{ deferAcceptance: true }
		);
	}

	providesTheme(pluginId: string, themeId: string): boolean {
		const owner = this.engine.slots.resolveOwner('theme.definition', themeId);
		if (owner !== undefined) return owner === pluginId;
		const record = this.getInstalledRecord(pluginId);
		if (record?.manifest.themeId) return record.manifest.themeId === themeId;
		if (!record?.colorsJson) return false;
		try {
			return parseColorThemeJson(JSON.parse(record.colorsJson)).id === themeId;
		} catch {
			// Corrupt theme resources must not prevent uninstalling their plugin.
			return false;
		}
	}

	async deactivate(pluginId: string, options?: { revertThemes?: boolean }): Promise<void> {
		const preferred = options?.revertThemes
			? this.engine.state.userPreferences.visualThemeId
			: undefined;
		const ownsPreferred = preferred !== undefined && this.providesTheme(pluginId, preferred);
		await this.engine.unloadPlugin(pluginId);
		this.pendingAcceptance.delete(pluginId);
		this.activeHandles.get(pluginId)?.dispose();
		this.activeHandles.delete(pluginId);
		this.removeCss(pluginId);
		if (
			preferred !== undefined &&
			ownsPreferred &&
			Boolean(this.getInstalledRecord(pluginId)) &&
			this.engine.state.userPreferences.visualThemeId === preferred &&
			!this.engine.themes.isSelectable(preferred)
		) {
			await this.engine.revertToDefaultThemes();
		}
	}

	async deactivateAll(): Promise<void> {
		for (const id of this.activeHandles.keys()) {
			await this.deactivate(id, { revertThemes: false });
		}
	}

	disposeAll(): void {
		for (const handle of this.activeHandles.values()) handle.dispose();
		this.activeHandles.clear();
		this.pendingAcceptance.clear();
		for (const el of this.styleElements.values()) el.remove();
		this.styleElements.clear();
	}
}
