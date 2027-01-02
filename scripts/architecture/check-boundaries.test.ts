import { afterEach, describe, expect, it } from 'vite-plus/test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkBoundaries } from './check-boundaries';

const roots: string[] = [];
function project(files: Record<string, string>) {
	const root = mkdtempSync(join(tmpdir(), 'chronos-boundaries-'));
	roots.push(root);
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		writeFileSync(join(root, path), content);
	}
	return root;
}
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));

describe('workspace boundaries', () => {
	it('rejects package, relative, dynamic and Svelte imports across layers', () => {
		const root = project({
			'packages/core/package.json': '{"name":"@chronos/core","dependencies":{"svelte":"*"}}',
			'packages/core/src/main.ts': 'export { x } from "../../ui-kit/src/main";',
			'packages/ui-kit/package.json': '{"name":"@chronos/ui-kit"}',
			'packages/ui-kit/src/main.ts': 'export const x = 1;',
			'packages/plugins/a/package.json': '{"name":"@chronos/plugin-a"}',
			'packages/plugins/b/package.json': '{"name":"@chronos/plugin-b"}',
			'packages/plugins/a/src/main.ts': 'const x = import("@chronos/plugin-b");',
			'packages/plugins/a/src/View.svelte':
				'<script lang="ts">import x from "#lib/private.ts";</script><p>test</p>'
		});
		expect(checkBoundaries(root).map((error) => error.source)).toEqual(
			expect.arrayContaining([
				'packages/core/package.json',
				'packages/core/src/main.ts',
				'packages/plugins/a/src/main.ts',
				'packages/plugins/a/src/View.svelte'
			])
		);
	});
	it('checks both Svelte scripts for type imports and literal module loads', () => {
		const root = project({
			'packages/plugins/a/package.json': '{"name":"@chronos/plugin-a"}',
			'packages/plugins/a/src/View.svelte': `
				<script module lang="ts">
					type Entry = import('#lib/private.ts').Entry;
				</script>
				<script lang="ts">
					const load = () => require(\`$app/paths\`);
				</script>
			`
		});
		expect(
			checkBoundaries(root)
				.map(({ target }) => target)
				.sort()
		).toEqual(['#lib/private.ts', '$app/paths']);
	});

	it('keeps host services out of shared libraries and plugins, including indirect package declarations', () => {
		const root = project({
			'packages/ui-kit/package.json':
				'{"name":"@chronos/ui-kit","peerDependencies":{"svelte":"*","@capacitor/core":"*"}}',
			'packages/ui-kit/src/View.svelte':
				'<script lang="ts">import { base } from "$app/paths"; import { tick } from "svelte";</script>',
			'packages/codec-kit/package.json':
				'{"name":"@chronos/codec-kit","optionalDependencies":{"@chronos/plugin-a":"workspace:*"}}',
			'packages/codec-kit/src/main.mts':
				'import "../../ui-kit/src/main"; import "#lib/storage.ts";',
			'packages/plugins/a/package.json': '{"name":"@chronos/plugin-a"}',
			'packages/plugins/a/src/index.cts': `
				import native = require('@capacitor-firebase/analytics');
				import type { RequestHandler } from '@sveltejs/kit';
				import '@chronos/plugin-a/server';
				import '@chronos/codec-kit';
				import '$chronos-platform-adapter';
			`
		});
		expect(
			checkBoundaries(root)
				.map(({ target }) => target)
				.sort()
		).toEqual([
			'#lib/storage.ts',
			'$app/paths',
			'$chronos-platform-adapter',
			'../../ui-kit/src/main',
			'@capacitor-firebase/analytics',
			'@capacitor/core',
			'@chronos/plugin-a',
			'@sveltejs/kit'
		]);
	});

	it('checks handwritten service workers and platform sources independently of prior build outputs', () => {
		const root = project({
			'apps/web/package.json': '{"name":"@chronos/web"}',
			'apps/web/.vercel/output/functions/generated.js': 'import "@capacitor/core";',
			'apps/web/static/official-plugins/bundles/stale.js': 'import "@capacitor/core";',
			'apps/web/static/sw.js': 'import "@capacitor/share";',
			'apps/mobile/package.json': '{"name":"@chronos/mobile"}',
			'apps/mobile/ios/App/mirror.js': 'import "@chronos/plugin-a";',
			'apps/mobile/src/ios/runtime.ts': 'import "@chronos/plugin-a";'
		});
		expect(checkBoundaries(root).map(({ source }) => source)).toEqual([
			'apps/web/static/sw.js',
			'apps/mobile/src/ios/runtime.ts'
		]);
	});
	it('allows contracts, DOM type declarations, comments and local identifiers', () => {
		const root = project({
			'packages/core/package.json': '{"name":"@chronos/core"}',
			'packages/core/src/main.ts':
				'export {}; type Mount = (target: HTMLElement) => void; const window = 1; console.log(window); // import "svelte"',
			'packages/ui-kit/package.json':
				'{"name":"@chronos/ui-kit","dependencies":{"@chronos/core":"workspace:*"}}',
			'packages/ui-kit/src/Tree.svelte':
				'<script>import Tree from "./Tree.svelte"; let { child } = $props();</script>{#if child}<Tree {...child}/>{/if}',
			'packages/ui-kit/src/main.ts': 'import type { Mount } from "@chronos/core";'
		});
		expect(checkBoundaries(root)).toEqual([]);
	});
	it('rejects runtime DOM globals and DOM style writes in core', () => {
		const root = project({
			'packages/core/package.json': '{"name":"@chronos/core"}',
			'packages/core/src/browser.mjs':
				'export const current = globalThis["document"]; export const media = matchMedia("screen");',
			'packages/core/src/main.ts':
				'export function apply(target: HTMLElement) { target.style.setProperty("--x", "1"); target.appendChild(target); target["style"].setProperty("--y", "2"); return typeof window; }'
		});
		expect(checkBoundaries(root).map((error) => error.target)).toEqual(
			expect.arrayContaining(['window', 'style', 'appendChild', 'document', 'matchMedia'])
		);
	});
	it('rejects host runtime plugin imports and limits generated registries to their declared entry', () => {
		const root = project({
			'apps/web/package.json':
				'{"name":"@chronos/web","dependencies":{"@chronos/plugin-a":"workspace:*"}}',
			'apps/mobile/package.json': '{"name":"@chronos/mobile"}',
			'packages/plugins/a/package.json': '{"name":"@chronos/plugin-a"}',
			'apps/web/src/runtime.ts': 'import "@chronos/plugin-a";',
			'apps/mobile/src/runtime.ts': 'import "../../../packages/plugins/a/src/main";',
			'apps/web/src/lib/server/plugin-server-loader.generated.ts':
				'import "@chronos/plugin-a/server"; import "@chronos/plugin-a/mobile";',
			'apps/web/src/lib/boot/mobile-plugin-server-registry.generated.ts':
				'import "@chronos/plugin-a/mobile"; import "@chronos/plugin-a"; import "../../../../mobile/src/http/mobile-plugin-server-registry";',
			'apps/web/scripts/assemble.ts': 'import "@chronos/plugin-a/server/definition";',
			'apps/web/src/runtime.test.ts': 'import "@chronos/plugin-a";'
		});
		expect(checkBoundaries(root).map(({ source, target }) => [source, target])).toEqual([
			['apps/web/src/lib/boot/mobile-plugin-server-registry.generated.ts', '@chronos/plugin-a'],
			['apps/web/src/lib/server/plugin-server-loader.generated.ts', '@chronos/plugin-a/mobile'],
			['apps/web/src/runtime.ts', '@chronos/plugin-a'],
			['apps/mobile/src/runtime.ts', '../../../packages/plugins/a/src/main']
		]);
	});

	it('resolves platform aliases separately for Web and Mobile', () => {
		const root = project({
			'apps/web/package.json': '{"name":"@chronos/web"}',
			'apps/mobile/package.json': '{"name":"@chronos/mobile"}',
			'apps/web/src/main.ts': 'import "$chronos-platform-adapter";',
			'apps/web/src/lib/platform/web-platform-adapter.ts': 'export {};',
			'apps/mobile/src/mobile-platform-adapter.ts': 'import "@capacitor/core";'
		});
		expect(checkBoundaries(root, 'web')).toEqual([]);
		expect(checkBoundaries(root, 'mobile')).toEqual([]);
		writeFileSync(
			join(root, 'apps/web/src/main.ts'),
			'import "../../mobile/src/mobile-platform-adapter";'
		);
		expect(checkBoundaries(root, 'web')).toHaveLength(1);
		expect(checkBoundaries(root, 'mobile')).toEqual([]);
		expect(checkBoundaries(root).map(({ target }) => target)).toEqual([
			'../../mobile/src/mobile-platform-adapter'
		]);
	});

	it('groups overlapping static cycles once across both platforms and Svelte scripts', () => {
		const root = project({
			'apps/web/package.json': '{"name":"@chronos/web"}',
			'apps/web/src/lib/entry.ts': 'export { type Props, default } from "./Panel.svelte";',
			'apps/web/src/lib/Panel.svelte': `
				<script module>import "#lib/entry.ts";</script>
				<script lang="ts">import { value, type Mode } from "./shared";</script>
			`,
			'apps/web/src/lib/shared/index.ts': 'export * from "../entry";'
		});
		expect(checkBoundaries(root)).toEqual([
			{
				source: 'apps/web/src/lib/Panel.svelte',
				target: 'apps/web/src/lib/entry.ts, apps/web/src/lib/shared/index.ts',
				rule: expect.stringContaining('web / mobile')
			}
		]);
	});

	it('tracks self-references through workspace entry points and exported subpaths', () => {
		const root = project({
			'packages/ui-kit/package.json': JSON.stringify({
				name: '@chronos/ui-kit',
				exports: {
					'.': { types: './dist/index.d.ts', import: './src/index.ts' },
					'./*': { default: './src/*' },
					'./button': { default: './src/components/button.ts' }
				}
			}),
			'packages/ui-kit/src/index.ts': 'export { render } from "@chronos/ui-kit/button";',
			'packages/ui-kit/src/components/button.ts':
				'import "@chronos/ui-kit/theme/colors.ts"; export function render() {}',
			'packages/ui-kit/src/theme/colors.ts': 'import "@chronos/ui-kit";'
		});
		expect(checkBoundaries(root, 'web')).toEqual([
			{
				source: 'packages/ui-kit/src/components/button.ts',
				target: 'packages/ui-kit/src/index.ts, packages/ui-kit/src/theme/colors.ts',
				rule: expect.stringContaining('循环依赖')
			}
		]);
	});

	it('counts inline type imports only where the compiler preserves module side effects', () => {
		const root = project({
			'tsconfig.json': '{"compilerOptions":{"verbatimModuleSyntax":true}}',
			'apps/web/package.json': '{"name":"@chronos/web"}',
			'apps/web/tsconfig.json': '{"extends":"../../tsconfig.json"}',
			'apps/web/src/lib/entry.ts': `
				import { type Config } from "./config";
				export { type Option } from "./options";
				export { default } from "./Panel.svelte";
			`,
			'apps/web/src/lib/config.ts': 'import "./entry"; export type Config = string;',
			'apps/web/src/lib/options.ts': 'import "./entry"; export type Option = number;',
			'apps/web/src/lib/Panel.svelte':
				'<script lang="ts">import { type Option } from "./entry";</script>',
			'packages/ui-kit/package.json': '{"name":"@chronos/ui-kit"}',
			'packages/ui-kit/tsconfig.json': '{"compilerOptions":{"verbatimModuleSyntax":false}}',
			'packages/ui-kit/src/entry.ts': 'import { type Config } from "./config";',
			'packages/ui-kit/src/config.ts': 'import "./entry"; export type Config = string;'
		});
		expect(checkBoundaries(root, 'web')).toEqual([
			{
				source: 'apps/web/src/lib/config.ts',
				target: 'apps/web/src/lib/entry.ts',
				rule: expect.stringContaining('循环依赖')
			}
		]);
	});

	it('distinguishes eager Mobile adapter cycles from type references and lazy loads', () => {
		const root = project({
			'apps/web/package.json': '{"name":"@chronos/web"}',
			'apps/mobile/package.json': '{"name":"@chronos/mobile"}',
			'apps/web/src/lib/host.ts': 'import "$chronos-platform-adapter";',
			'apps/web/src/lib/platform/web-platform-adapter.ts': `
				import type { Host } from "../host";
				import { type Port } from "../host";
				export type * from "../host";
				export { type Action } from "../host";
				export const load = () => import("../host");
			`,
			'apps/mobile/src/mobile-platform-adapter.ts': 'import "../../web/src/lib/host";'
		});
		expect(checkBoundaries(root, 'web')).toEqual([]);
		expect(checkBoundaries(root)).toEqual([
			{
				source: 'apps/mobile/src/mobile-platform-adapter.ts',
				target: 'apps/web/src/lib/host.ts',
				rule: expect.stringContaining('mobile')
			}
		]);
	});
});
