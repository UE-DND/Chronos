import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, lazyPlugins } from 'vite-plus';
import { createChronosAlias } from './scripts/resolve-chronos-aliases.ts';

const chronosAlias = createChronosAlias();
const appVersion = JSON.parse(
	readFileSync(
		resolve(fileURLToPath(new URL('.', import.meta.url)), 'apps/web/package.json'),
		'utf8'
	)
).version as string;

export default defineConfig({
	defaultPackage: './apps/web',
	resolve: {
		alias: [
			{ find: '#lib', replacement: fileURLToPath(new URL('./apps/web/src/lib', import.meta.url)) },
			{
				find: '$chronos-platform-adapter',
				replacement: fileURLToPath(
					new URL('./apps/web/src/lib/platform/web-platform-adapter.ts', import.meta.url)
				)
			},
			{
				find: /^\$app\/env$/,
				replacement: fileURLToPath(
					new URL('./node_modules/@sveltejs/kit/src/runtime/app/env/index.js', import.meta.url)
				)
			},
			{
				find: '$app/paths',
				replacement: fileURLToPath(
					new URL('./apps/web/src/test-mocks/app-paths.ts', import.meta.url)
				)
			},
			{
				find: 'virtual:pwa-register',
				replacement: fileURLToPath(
					new URL('./apps/web/src/test-mocks/pwa-register.ts', import.meta.url)
				)
			},
			{
				find: '$app/navigation',
				replacement: fileURLToPath(
					new URL('./apps/web/src/test-mocks/app-navigation.ts', import.meta.url)
				)
			},
			{
				find: '$app/state',
				replacement: fileURLToPath(
					new URL('./node_modules/@sveltejs/kit/src/runtime/app/state/index.js', import.meta.url)
				)
			},
			{
				find: '$app/env/public',
				replacement: fileURLToPath(
					new URL('./apps/web/src/test-mocks/app-env-public.ts', import.meta.url)
				)
			},
			...chronosAlias
		],
		dedupe: ['svelte']
	},
	environments: {
		ssr: {
			// Compile the Svelte components that bits-ui ships.
			resolve: { noExternal: ['bits-ui'] }
		}
	},
	define: {
		__BUILD_TIME__: JSON.stringify(new Date().toISOString()),
		__CHRONOS_PROFILE__: JSON.stringify(process.env.CHRONOS_PROFILE ?? 'chronos-default'),
		__ANALYTICS_ENABLED__: JSON.stringify(true),
		__FIREBASE_ANDROID_CONFIGURED__: JSON.stringify(true),
		__FIREBASE_IOS_CONFIGURED__: JSON.stringify(false),
		__IOS_RELEASE_FEED_URL__: JSON.stringify(''),
		__SVELTEKIT_APP_VERSION__: JSON.stringify(appVersion),
		__SVELTEKIT_DEV__: JSON.stringify(false),
		__SVELTEKIT_PAYLOAD_URL__: JSON.stringify(''),
		__SVELTEKIT_EXPERIMENTAL_EXPLICIT_ENVIRONMENT_VARIABLES__: JSON.stringify(false)
	},
	staged: {
		// Plain .js is excluded: the only tracked .js files are the generated
		// official-plugin bundles, which must never be reformatted after the
		// build computed their manifest sha256 (see scripts/official-plugin-build/verify-official-plugins.ts).
		'*.{ts,tsx,vue,svelte,json,css,html}': 'vp check --fix'
	},
	run: {
		tasks: {
			// dev/build stay in package.json; apps/web/vercel.json configures Vercel deploy.
			preview: {
				command: 'vp -C apps/web preview',
				cache: false
			},
			'build:browser': { command: 'vpx ./scripts/e2e/build.ts', cache: false },
			'test:browser': {
				dependsOn: ['build:browser'],
				command: 'playwright test',
				cache: false
			},
			'build:cqut': {
				command:
					'CHRONOS_DISTRIBUTION=cqut node --experimental-strip-types apps/web/scripts/run-host.ts build',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'ANALYZE', 'SOURCE_DATE_EPOCH']
				}
			},
			'build:cqut-offline': {
				command:
					'CHRONOS_DISTRIBUTION=cqut-offline node --experimental-strip-types apps/web/scripts/run-host.ts build',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'ANALYZE', 'SOURCE_DATE_EPOCH']
				}
			},
			'build:default': {
				command:
					'CHRONOS_DISTRIBUTION=default node --experimental-strip-types apps/web/scripts/run-host.ts build',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'ANALYZE', 'SOURCE_DATE_EPOCH']
				}
			},
			'build:pages': {
				command:
					'CHRONOS_DEPLOY_TARGET=pages CHRONOS_DISTRIBUTION=pages node --experimental-strip-types apps/web/scripts/run-host.ts build && cp apps/web/build/404.html apps/web/build/index.html',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'ANALYZE', 'SOURCE_DATE_EPOCH']
				}
			},
			'build:cloudflare': {
				command: 'node --experimental-strip-types scripts/run-host.ts build --target cloudflare',
				cwd: 'apps/web',
				cache: false
			},
			'preview:cloudflare': {
				command: 'CHRONOS_DEPLOY_TARGET=cloudflare vp preview',
				cwd: 'apps/web',
				cache: false
			},
			'deploy:cloudflare': {
				command: 'node --experimental-strip-types scripts/deploy-cloudflare.ts',
				cwd: 'apps/web',
				cache: false
			},
			'build:mobile': {
				command:
					'CHRONOS_DEPLOY_TARGET=mobile CHRONOS_DISTRIBUTION=mobile node --experimental-strip-types apps/web/scripts/run-host.ts build',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'SOURCE_DATE_EPOCH']
				}
			},
			'mobile:build': {
				command:
					'CHRONOS_DEPLOY_TARGET=mobile CHRONOS_DISTRIBUTION=mobile node --experimental-strip-types apps/web/scripts/run-host.ts build && vp run --filter @chronos/mobile sync',
				// Sync updates native projects and plugin sources outside the web build output.
				cache: false
			},
			'mobile:sync': {
				command: 'vp run --filter @chronos/mobile sync',
				cache: false
			},
			'mobile:open:android': {
				command: 'vp run --filter @chronos/mobile open:android',
				cache: false
			},
			'bundle:analyze': {
				command:
					'ANALYZE=true CHRONOS_DISTRIBUTION=default node --experimental-strip-types apps/web/scripts/run-host.ts build',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'ANALYZE', 'SOURCE_DATE_EPOCH']
				}
			},
			check:
				'node --experimental-strip-types scripts/release-notes.ts check && node --experimental-strip-types scripts/architecture/check-boundaries.ts && node --experimental-strip-types apps/web/scripts/emit-profile-artifacts.ts && vp check && vp run --filter @chronos/web check:web',
			'check:watch': {
				command: 'vp run --filter @chronos/web check:web --watch',
				cache: false
			},
			lint: 'vp fmt --check . && vp lint .',
			format: 'vp fmt .',
			test: {
				// App-engine integration tests load the published plugin catalog and bundles.
				dependsOn: ['build:official-plugins'],
				command:
					'node --experimental-strip-types scripts/emit-profile-artifacts.ts && vp test -- --run',
				cwd: 'apps/web'
			},
			'theme:generate': {
				command: 'node --experimental-strip-types scripts/generate-theme-tokens.ts',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV']
				}
			},
			'icons:png': 'node --experimental-strip-types scripts/generate-icons.ts',
			'bench:share-link': {
				command: 'vpx ./scripts/share-link-compression-benchmark.ts',
				cache: false
			},
			'build:official-plugins': {
				command:
					'node --experimental-strip-types scripts/official-plugin-build/build-official-plugins.ts',
				cache: {
					env: ['CHRONOS_*', 'PUBLIC_*', 'VITE_*', 'NODE_ENV', 'SOURCE_DATE_EPOCH']
				}
			},
			'fetch:holiday-cn-fallback':
				'node --experimental-strip-types scripts/fetch-holiday-cn-fallback.ts',
			'verify:official-plugins':
				'node --experimental-strip-types scripts/official-plugin-build/verify-official-plugins.ts'
		}
	},
	lint: {
		ignorePatterns: [
			'apps/mobile/ios/App/CapApp-SPM/symlinks/**',
			'apps/web/static/official-plugins/bundles/**',
			'**/*.bundle.js',
			'dist/**',
			'.cloudflare/',
			'.svelte-kit/',
			'apps/mobile/android/**'
		],
		options: {
			typeAware: true,
			typeCheck: true
		},
		rules: {
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/no-misused-promises': 'error',
			eqeqeq: ['error', 'always', { null: 'ignore' }],
			'no-debugger': 'error'
		}
	},
	fmt: {
		useTabs: true,
		singleQuote: true,
		trailingComma: 'none',
		printWidth: 100,
		sortPackageJson: false,
		sortTailwindcss: {
			stylesheet: './apps/web/src/routes/layout.css'
		},
		svelte: {},
		ignorePatterns: [
			'package-lock.json',
			'pnpm-lock.yaml',
			'yarn.lock',
			'bun.lock',
			'bun.lockb',
			'**/static/',
			'**/.cloudflare/',
			'**/.svelte-kit/',
			'**/node_modules/',
			'/drizzle/',
			'**/*.generated.ts',
			'apps/mobile/android/**',
			'apps/mobile/ios/**'
		]
	},
	plugins: lazyPlugins(() => [
		svelte({
			compilerOptions: {
				runes: true
			}
		})
	]),
	test: {
		expect: { requireAssertions: true },
		environment: 'node',
		include: [
			'apps/web/src/**/*.{test,spec}.{js,ts}',
			'apps/web/scripts/**/*.{test,spec}.{js,ts}',
			'apps/mobile/**/*.{test,spec}.{js,ts}',
			'packages/**/*.{test,spec}.{js,ts}',
			'scripts/**/*.{test,spec}.{js,ts}'
		],
		exclude: [
			'apps/web/src/**/*.svelte.{test,spec}.{js,ts}',
			'**/node_modules/**',
			'packages/**/node_modules/**',
			'apps/mobile/**/node_modules/**'
		]
	}
});
