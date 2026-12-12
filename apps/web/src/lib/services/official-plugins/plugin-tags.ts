import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
import { resolveLocaleMapText, type PluginManifest, type ToolGroup } from '@chronos/core';

/** Preset plugin category tags shown in official plugin UI. */
export const PLUGIN_CATEGORY_TAG_IDS = [
	'theme',
	'source',
	'tool-utility',
	'tool-dev',
	'exporter',
	'codec'
] as const;

const CATEGORY_META = {
	theme: ['pluginTags.theme', 'bg-tertiary-container/80 text-on-tertiary-container'],
	source: ['pluginTags.source', 'bg-primary-container/80 text-on-primary-container'],
	codec: ['pluginTags.codec', 'bg-secondary-container/80 text-on-secondary-container'],
	exporter: ['pluginTags.exporter', 'bg-secondary-container/80 text-on-secondary-container'],
	'tool-utility': ['pluginTags.toolUtility', 'bg-surface-variant/80 text-on-surface-variant'],
	'tool-dev': ['pluginTags.toolDev', 'bg-surface-variant/80 text-on-surface-variant']
} as const;

export function resolvePluginCatalogCategory(input: {
	type?: string;
	category?: string;
	toolGroup?: ToolGroup;
}): string {
	const baseType = input.type ?? input.category;
	if (baseType !== 'tool') return baseType ?? 'extension';
	return input.toolGroup === 'dev' ? 'tool-dev' : 'tool-utility';
}

export const resolveManifestCatalogCategory: (
	manifest: Pick<PluginManifest, 'type' | 'toolGroup'>
) => string = resolvePluginCatalogCategory;

export function getPluginCategoryMeta(categoryOrType?: string): {
	label: string;
	badgeClass: string;
} {
	const [key, badgeClass] = (categoryOrType &&
		CATEGORY_META[categoryOrType as keyof typeof CATEGORY_META]) || [
		'pluginTags.extension',
		'bg-surface-variant/80 text-on-surface-variant'
	];
	return { label: hostT(key), badgeClass };
}

export function getPluginCategorySortIndex(categoryOrType?: string): number {
	const index = PLUGIN_CATEGORY_TAG_IDS.indexOf(
		categoryOrType as (typeof PLUGIN_CATEGORY_TAG_IDS)[number]
	);
	return index >= 0 ? index : PLUGIN_CATEGORY_TAG_IDS.length;
}

export function comparePluginDisplayNames(
	left: string | Record<string, string>,
	right: string | Record<string, string>,
	locale: string
): number {
	const text = (v: string | Record<string, string>) =>
		typeof v === 'string' ? v : resolveLocaleMapText(v, locale);
	return text(left).localeCompare(text(right), locale, { sensitivity: 'base' });
}

export function compareCatalogManifests(
	left: Pick<PluginManifest, 'id' | 'name' | 'type' | 'toolGroup'>,
	right: Pick<PluginManifest, 'id' | 'name' | 'type' | 'toolGroup'>,
	locale: string
): number {
	const categoryDelta =
		getPluginCategorySortIndex(resolvePluginCatalogCategory(left)) -
		getPluginCategorySortIndex(resolvePluginCatalogCategory(right));
	return categoryDelta !== 0
		? categoryDelta
		: comparePluginDisplayNames(left.name, right.name, locale);
}

export function groupCatalogManifestsByCategory<T extends { manifest: PluginManifest }>(
	entries: readonly T[],
	locale: string
): Array<{ category: string; entries: T[] }> {
	const sorted = [...entries].sort((l, r) =>
		compareCatalogManifests(l.manifest, r.manifest, locale)
	);
	const groups: Array<{ category: string; entries: T[] }> = [];
	for (const entry of sorted) {
		const category = resolvePluginCatalogCategory(entry.manifest);
		const last = groups.at(-1);
		if (last?.category === category) last.entries.push(entry);
		else groups.push({ category, entries: [entry] });
	}
	return groups;
}
