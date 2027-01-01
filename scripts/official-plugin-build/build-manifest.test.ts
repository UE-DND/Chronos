import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vite-plus/test';
import { buildDevManifestForPlugin, buildManifestForPlugin } from './build-manifest.ts';

const releaseVersion = '0.0.0-test';

describe('buildManifestForPlugin', () => {
	it('includes bundle and css hashes when assets are present', () => {
		const code = 'export default { id: "tool-today", name: "今日😀" };';
		const cssCode = '.x { color: red; }';

		const manifest = buildManifestForPlugin(
			{
				id: 'tool-today',
				type: 'tool',
				toolGroup: 'utility',
				sourceDir: 'today',
				name: { 'zh-CN': '今日', en: 'Today' },
				description: { 'zh-CN': 'd', en: 'd' }
			},
			{ code, cssCode, colorsJson: null, iconThemeJson: null },
			releaseVersion
		);

		expect(manifest.downloadSizeBytes).toBe(Buffer.byteLength(code) + Buffer.byteLength(cssCode));
		expect(manifest.version).toBe(releaseVersion);
		expect(manifest.bundleUrl).toBe('/official-plugins/bundles/tool-today/bundle.js');
		expect(manifest.sha256).toBe(createHash('sha256').update(code).digest('hex'));
		expect(manifest.cssUrl).toBe('/official-plugins/bundles/tool-today/bundle.css');
		expect(manifest.cssSha256).toBe(createHash('sha256').update(cssCode).digest('hex'));
	});

	it('includes rev-scoped URLs for dev manifests', () => {
		const code = 'export default { id: "tool-today" };';

		const manifest = buildManifestForPlugin(
			{
				id: 'tool-today',
				type: 'tool',
				toolGroup: 'utility',
				sourceDir: 'today',
				name: { 'zh-CN': '今日', en: 'Today' },
				description: { 'zh-CN': 'd', en: 'd' }
			},
			{ code, cssCode: null, colorsJson: null, iconThemeJson: null },
			releaseVersion
		);

		expect(manifest.bundleUrl).toBe('/official-plugins/bundles/tool-today/bundle.js');

		const devManifest = buildDevManifestForPlugin(
			{
				id: 'tool-today',
				type: 'tool',
				toolGroup: 'utility',
				sourceDir: 'today',
				name: { 'zh-CN': '今日', en: 'Today' },
				description: { 'zh-CN': 'd', en: 'd' }
			},
			{ code, cssCode: null, colorsJson: null, iconThemeJson: null },
			releaseVersion,
			'abc123'
		);

		expect(devManifest.devRev).toBe('abc123');
		expect(devManifest.bundleUrl).toBe('/official-plugins/bundles/tool-today/abc123/bundle.js');
	});

	it('writes allowedDomains and capabilities from plugin definitions into prod and dev manifests', () => {
		const emptyAssets = {
			code: 'export default {}',
			cssCode: null,
			colorsJson: null,
			iconThemeJson: null
		};
		const base = {
			name: { 'zh-CN': '测试插件', en: 'Test Plugin' },
			description: { 'zh-CN': 'd', en: 'd' }
		};
		const sourcePlugin = {
			...base,
			id: 'source-example',
			type: 'source' as const,
			sourceDir: 'example-source',
			allowedDomains: ['auth.example.edu.cn', 'timetable.example.edu.cn', 'auth.example.edu.cn']
		};
		const devDomainPlugin = {
			...base,
			id: 'tool-example-feed',
			type: 'tool' as const,
			toolGroup: 'utility' as const,
			sourceDir: 'example-feed',
			allowedDomains: ['cdn.example.org', 'raw.example.com']
		};
		const capabilityPlugin = {
			...base,
			id: 'tool-example-clock',
			type: 'tool' as const,
			toolGroup: 'dev' as const,
			sourceDir: 'example-clock',
			capabilities: ['clock' as const]
		};
		const plainPlugin = {
			...base,
			id: 'tool-example-plain',
			type: 'tool' as const,
			toolGroup: 'utility' as const,
			sourceDir: 'example-plain'
		};

		const sourceManifest = buildManifestForPlugin(sourcePlugin, emptyAssets, releaseVersion);
		const devDomainManifest = buildDevManifestForPlugin(
			devDomainPlugin,
			emptyAssets,
			releaseVersion,
			'rev1'
		);
		const capabilityManifest = buildManifestForPlugin(
			capabilityPlugin,
			emptyAssets,
			releaseVersion
		);
		const capabilityDevManifest = buildDevManifestForPlugin(
			capabilityPlugin,
			emptyAssets,
			releaseVersion,
			'rev1'
		);
		const plainManifest = buildManifestForPlugin(plainPlugin, emptyAssets, releaseVersion);

		expect(sourceManifest.allowedDomains).toEqual([
			'auth.example.edu.cn',
			'timetable.example.edu.cn'
		]);
		expect(devDomainManifest.allowedDomains).toEqual(['cdn.example.org', 'raw.example.com']);
		expect(capabilityManifest.capabilities).toEqual(['clock']);
		expect(capabilityDevManifest.capabilities).toEqual(['clock']);
		expect(plainManifest.allowedDomains).toBeUndefined();
		expect(plainManifest.capabilities).toBeUndefined();
	});

	it('rejects invalid allowedDomains and capabilities when building manifests', () => {
		const emptyAssets = {
			code: 'export default {}',
			cssCode: null,
			colorsJson: null,
			iconThemeJson: null
		};
		const base = {
			id: 'tool-today',
			type: 'tool' as const,
			toolGroup: 'utility' as const,
			sourceDir: 'today',
			name: { 'zh-CN': '今日', en: 'Today' },
			description: { 'zh-CN': 'd', en: 'd' }
		};

		expect(() =>
			buildManifestForPlugin({ ...base, allowedDomains: ['edu.cn'] }, emptyAssets, releaseVersion)
		).toThrow(/invalid allowed domain/);
		expect(() =>
			buildDevManifestForPlugin(
				{ ...base, capabilities: ['admin' as never] },
				emptyAssets,
				releaseVersion,
				'rev1'
			)
		).toThrow(/invalid capability/);
	});
});
