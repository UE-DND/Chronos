import { describe, expect, it } from 'vite-plus/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	resolveDeployTarget,
	getDeployTargetDefinition,
	createDeployTargetAdapter,
	DEPLOY_TARGET_DEFINITIONS
} from './deploy-targets.ts';

const webPackageJsonPath = resolve(
	fileURLToPath(new URL('.', import.meta.url)),
	'../../package.json'
);

describe('deploy-targets configuration & isolation', () => {
	it('resolves deploy target from environment with vercel default', () => {
		expect(resolveDeployTarget({})).toBe('vercel');
		expect(resolveDeployTarget({ CHRONOS_DEPLOY_TARGET: '' })).toBe('vercel');
		expect(resolveDeployTarget({ CHRONOS_DEPLOY_TARGET: 'vercel' })).toBe('vercel');
		expect(resolveDeployTarget({ CHRONOS_DEPLOY_TARGET: 'pages' })).toBe('pages');
		expect(resolveDeployTarget({ CHRONOS_DEPLOY_TARGET: 'cloudflare' })).toBe('cloudflare');
		expect(resolveDeployTarget({ CHRONOS_DEPLOY_TARGET: 'mobile' })).toBe('mobile');
	});

	it('throws clear descriptive error on unknown deploy target', () => {
		expect(() => resolveDeployTarget({ CHRONOS_DEPLOY_TARGET: 'unknown' })).toThrow(
			'Unknown deploy target: "unknown". Supported targets are: vercel, cloudflare, pages, mobile.'
		);
		expect(() => resolveDeployTarget('electron')).toThrow(
			'Unknown deploy target: "electron". Supported targets are: vercel, cloudflare, pages, mobile.'
		);
	});

	it('uses an explicit deployment path and rejects invalid or mobile paths', () => {
		expect(getDeployTargetDefinition('pages', '/Other').basePath).toBe('/Other');
		expect(getDeployTargetDefinition('vercel', '/one/two').basePath).toBe('/one/two');
		expect(getDeployTargetDefinition('pages', '').basePath).toBe('');
		for (const invalid of ['relative', '/trailing/', '/one/../two', '/a?b']) {
			expect(() => getDeployTargetDefinition('pages', invalid)).toThrow('CHRONOS_BASE_PATH');
		}
		expect(() => getDeployTargetDefinition('mobile', '/Other')).toThrow('Mobile');
	});

	it('keeps Cloudflare Workers at the root so its adapter and offline artifacts share a directory', () => {
		expect(getDeployTargetDefinition('cloudflare', '').basePath).toBe('');
		expect(() => getDeployTargetDefinition('cloudflare', '/Other')).toThrow(
			'Cloudflare Workers deployment base must remain empty'
		);
	});

	it('creates correct adapters from definitions', () => {
		const cloudflareAdapter = createDeployTargetAdapter(DEPLOY_TARGET_DEFINITIONS.cloudflare);
		expect(cloudflareAdapter.name).toBe('@sveltejs/adapter-cloudflare');

		const mobileAdapter = createDeployTargetAdapter(DEPLOY_TARGET_DEFINITIONS.mobile);
		expect(mobileAdapter.name).toBe('@sveltejs/adapter-static');

		const pagesAdapter = createDeployTargetAdapter(DEPLOY_TARGET_DEFINITIONS.pages);
		expect(pagesAdapter.name).toBe('@sveltejs/adapter-static');

		const vercelAdapter = createDeployTargetAdapter(DEPLOY_TARGET_DEFINITIONS.vercel);
		expect(vercelAdapter.name).toBe('@sveltejs/adapter-vercel');
	});

	it('guarantees apps/web has zero @capacitor/* dependencies in package.json', () => {
		const pkg = JSON.parse(readFileSync(webPackageJsonPath, 'utf8'));
		const allDeps = {
			...pkg.dependencies,
			...pkg.devDependencies,
			...pkg.optionalDependencies
		};

		const capacitorDeps = Object.keys(allDeps).filter(
			(dep) => dep.startsWith('@capacitor') || dep === '@chronos/platform-capacitor'
		);

		expect(capacitorDeps).toEqual([]);
	});
});
