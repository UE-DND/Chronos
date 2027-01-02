import type { PluginManifest } from '@chronos/core';

export const OFFICIAL_PLUGINS_PLUGIN_ID = 'core.official-plugins';
export const INSTALLED_STORAGE_KEY = 'installed_plugins';

export const PLUGIN_ASSET_SPECS = [
	{ urlField: 'colorsUrl', hashField: 'colorsSha256', recordField: 'colorsJson', label: 'colors' },
	{
		urlField: 'iconThemeUrl',
		hashField: 'iconThemeSha256',
		recordField: 'iconThemeJson',
		label: 'icon theme'
	},
	{ urlField: 'bundleUrl', hashField: 'sha256', recordField: 'code', label: 'bundle' },
	{ urlField: 'cssUrl', hashField: 'cssSha256', recordField: 'cssCode', label: 'css' }
] as const;

export type PluginTextAssets = Record<
	(typeof PLUGIN_ASSET_SPECS)[number]['recordField'],
	string | null
>;

export interface PluginHotUpdate extends PluginTextAssets {
	id: string;
	type?: 'theme' | 'tool' | 'source' | 'codec';
	manifest?: Record<string, unknown>;
}

export interface InstalledOfficialPluginRecord extends Partial<PluginTextAssets> {
	/** Immutable resource reference assigned by the browser repository. */
	resourceId?: string;
	revision?: number;
	acceptedHostVersion?: string;
	origin: { kind: 'user' } | { kind: 'profile'; profileId: string };
	initialConfig?: Record<string, unknown>;
	wallpaperAssetId?: string;
	/** Downloaded bytes carried only until the image and installation commit together. */
	wallpaperBlob?: Blob;
	manifest: PluginManifest;
	manifestUrl?: string;
	installedAt: number;
}

export interface OfficialPluginAssets extends Partial<PluginTextAssets> {
	wallpaper?: Blob;
}
