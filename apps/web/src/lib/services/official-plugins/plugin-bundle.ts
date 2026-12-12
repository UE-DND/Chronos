import {
	isAllowedDomainPattern,
	isPluginCapability,
	type ChronosPlugin,
	type PluginManifest
} from '@chronos/core';
import { PLUGIN_ASSET_SPECS } from './official-plugin-types';

function resolvePluginExport(mod: Record<string, unknown>): ChronosPlugin | null {
	const candidate = (mod.default ?? mod) as Partial<ChronosPlugin> | null;
	return candidate &&
		typeof candidate === 'object' &&
		typeof candidate.id === 'string' &&
		typeof candidate.apply === 'function'
		? (candidate as ChronosPlugin)
		: null;
}

/** Load an ESM bundle from verified source code via blob/data dynamic import. */
export async function loadEsmPluginFromCode(code: string): Promise<ChronosPlugin> {
	const importExport = async (url: string) =>
		resolvePluginExport((await import(/* @vite-ignore */ url)) as Record<string, unknown>);

	if (typeof Blob !== 'undefined' && typeof URL?.createObjectURL === 'function') {
		const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
		try {
			const plugin = await importExport(url);
			if (plugin) return plugin;
		} catch {
			// fall through to data URL
		} finally {
			URL.revokeObjectURL(url);
		}
	}

	if (typeof Buffer !== 'undefined') {
		try {
			const plugin = await importExport(
				`data:text/javascript;base64,${Buffer.from(code, 'utf-8').toString('base64')}`
			);
			if (plugin) return plugin;
		} catch {
			// fall through to error
		}
	}

	throw new Error('Invalid plugin bundle: missing id or apply()');
}

export function validatePluginManifest(manifest: unknown): asserts manifest is PluginManifest {
	if (!manifest || typeof manifest !== 'object') throw new Error('Invalid plugin manifest');
	const m = manifest as Record<string, unknown>;
	if (typeof m.id !== 'string' || !m.id) throw new Error('Invalid plugin manifest: missing id');
	if (m.id.startsWith('core.')) throw new Error('Invalid plugin manifest: reserved host plugin id');
	if (typeof m.version !== 'string' || !m.version)
		throw new Error('Invalid plugin manifest: missing version');
	if (m.bundleFormat !== 'esm')
		throw new Error('Invalid plugin manifest: bundleFormat must be esm');
	if (
		m.downloadSizeBytes !== undefined &&
		(typeof m.downloadSizeBytes !== 'number' ||
			!Number.isSafeInteger(m.downloadSizeBytes) ||
			m.downloadSizeBytes < 0)
	) {
		throw new Error(
			'Invalid plugin manifest: downloadSizeBytes must be a non-negative safe integer'
		);
	}
	if (
		m.optionalServerCapabilities !== undefined &&
		(!Array.isArray(m.optionalServerCapabilities) ||
			!m.optionalServerCapabilities.every(
				(cap: unknown) =>
					cap != null &&
					typeof cap === 'object' &&
					typeof (cap as Record<string, unknown>).pluginId === 'string' &&
					Boolean(((cap as Record<string, unknown>).pluginId as string).trim()) &&
					typeof (cap as Record<string, unknown>).action === 'string' &&
					Boolean(((cap as Record<string, unknown>).action as string).trim())
			))
	) {
		throw new Error(
			'Invalid plugin manifest: optionalServerCapabilities must declare pluginId and action'
		);
	}
	if (
		m.allowedDomains !== undefined &&
		(!Array.isArray(m.allowedDomains) ||
			!m.allowedDomains.every(
				(domain) => typeof domain === 'string' && isAllowedDomainPattern(domain)
			))
	) {
		throw new Error('Invalid plugin manifest: allowedDomains contains invalid or public domain');
	}
	if (
		m.capabilities !== undefined &&
		(!Array.isArray(m.capabilities) || !m.capabilities.every(isPluginCapability))
	) {
		throw new Error('Invalid plugin manifest: capabilities contains unsupported entry');
	}

	const hasUrl = (field: string) => typeof m[field] === 'string' && (m[field] as string).length > 0;
	if (!hasUrl('bundleUrl') && !hasUrl('colorsUrl')) {
		throw new Error('Invalid plugin manifest: require bundleUrl or colorsUrl');
	}
	for (const { urlField, hashField } of PLUGIN_ASSET_SPECS) {
		if (hasUrl(urlField) && !hasUrl(hashField)) {
			throw new Error(`Invalid plugin manifest: missing ${hashField} for ${urlField}`);
		}
	}
	if (m.type === 'tool' && m.toolGroup !== 'utility' && m.toolGroup !== 'dev') {
		throw new Error('Invalid plugin manifest: tool plugins require toolGroup (utility or dev)');
	}
}
