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

export interface InstalledOfficialPluginRecord {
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
	code?: string | null;
	colorsJson?: string | null;
	iconThemeJson?: string | null;
	cssCode?: string | null;
	manifestUrl?: string;
	installedAt: number;
}

export interface OfficialPluginAssets {
	wallpaper?: Blob;
	code?: string | null;
	colorsJson?: string | null;
	iconThemeJson?: string | null;
	cssCode?: string | null;
}
