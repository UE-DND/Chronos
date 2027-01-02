import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ts from 'typescript/ast';
import { API } from 'typescript/sync';
import { parse } from 'svelte/compiler';
import { createChronosAlias } from '../resolve-chronos-aliases.ts';
import { isCapacitorModule } from './native-build-guard.ts';
import { findImportCycles } from './import-cycles.ts';

export interface BoundaryViolation {
	source: string;
	target: string;
	rule: string;
}
const platforms = ['web', 'mobile'] as const;
type Platform = (typeof platforms)[number];
const adapters = {
	web: 'apps/web/src/lib/platform/web-platform-adapter.ts',
	mobile: 'apps/mobile/src/mobile-platform-adapter.ts'
};

function readWorkspaces(root: string) {
	const directories = [
		...platforms.map((platform) => `apps/${platform}`),
		...['packages', 'packages/plugins'].flatMap((path) =>
			existsSync(join(root, path))
				? readdirSync(join(root, path)).map((name) => `${path}/${name}`)
				: []
		)
	];
	return directories.flatMap((directory) => {
		const path = join(root, directory, 'package.json');
		if (!existsSync(path)) return [];
		const manifest = JSON.parse(readFileSync(path, 'utf8'));
		const dependencies = Object.keys({
			...manifest.dependencies,
			...manifest.peerDependencies,
			...manifest.optionalDependencies
		});
		return [{ name: manifest.name as string, directory, dependencies }];
	});
}

const ignored = new Set([
	'node_modules',
	'dist',
	'dev-dist',
	'.svelte-kit',
	'.vercel',
	'.cloudflare',
	'.wrangler',
	'.netlify',
	'.output',
	'build',
	'paraglide',
	'tests',
	'test-utils'
]);
const excludedTrees = new Set([
	'apps/mobile/android',
	'apps/mobile/ios',
	'apps/web/static/official-plugins',
	'apps/web/project.inlang/cache'
]);

function files(root: string, directory: string): string[] {
	return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
		const path = `${directory}/${entry.name}`;
		if (entry.isDirectory()) {
			if (ignored.has(entry.name) || excludedTrees.has(path)) return [];
			return files(root, path);
		}
		return /\.(?:[mc]?[jt]sx?|svelte)$/.test(path) && !/\.(?:test|spec)\.[mc]?[jt]sx?$/.test(path)
			? [path]
			: [];
	});
}

function scripts(path: string): string[] {
	const text = readFileSync(path, 'utf8');
	if (!path.endsWith('.svelte')) return [text];
	const ast = parse(text);
	return [ast.instance, ast.module].flatMap((script) =>
		script ? [text.slice(script.content.start, script.content.end)] : []
	);
}

function isRuntimeEdge(
	node: ts.ImportDeclaration | ts.ExportDeclaration,
	verbatimModuleSyntax: boolean
): boolean {
	let named;
	if (ts.isImportDeclaration(node)) {
		const clause = node.importClause;
		if (!clause) return true;
		if (clause.phaseModifier === ts.SyntaxKind.TypeKeyword) return false;
		// Oxc preserves the side effect of `import { type X } from './x'` in verbatim mode.
		if (clause.name || verbatimModuleSyntax) return true;
		named = clause.namedBindings;
	} else {
		if (node.isTypeOnly) return false;
		named = node.exportClause;
	}
	if (!named || !(ts.isNamedImports(named) || ts.isNamedExports(named))) return true;
	return !named.elements.length || named.elements.some((item) => !item.isTypeOnly);
}

function imports(api: API, text: string, path: string, verbatimModuleSyntax: boolean) {
	using source = api.createSourceFile(path, text, {
		scriptKind: path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
	});
	const values: { specifier: string; runtime: boolean }[] = [];
	function visit(node: ts.Node) {
		if (
			(ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
			node.moduleSpecifier &&
			ts.isStringLiteral(node.moduleSpecifier)
		)
			values.push({
				specifier: node.moduleSpecifier.text,
				runtime: isRuntimeEdge(node, verbatimModuleSyntax)
			});
		if (
			ts.isImportEqualsDeclaration(node) &&
			ts.isExternalModuleReference(node.moduleReference) &&
			ts.isStringLiteral(node.moduleReference.expression)
		)
			values.push({ specifier: node.moduleReference.expression.text, runtime: !node.isTypeOnly });
		if (
			ts.isImportTypeNode(node) &&
			ts.isLiteralTypeNode(node.argument) &&
			ts.isStringLiteral(node.argument.literal)
		)
			values.push({ specifier: node.argument.literal.text, runtime: false });
		if (
			ts.isCallExpression(node) &&
			(node.expression.kind === ts.SyntaxKind.ImportKeyword ||
				(ts.isIdentifier(node.expression) && node.expression.text === 'require')) &&
			node.arguments[0] &&
			ts.isStringLiteralLikeNode(node.arguments[0])
		)
			values.push({ specifier: node.arguments[0].text, runtime: false });
		node.forEachChild(visit);
	}
	visit(source.sourceFile);
	return values;
}

const mobileRegistry = 'apps/web/src/lib/boot/mobile-plugin-server-registry.generated.ts';
const serverRegistry = 'apps/web/src/lib/server/plugin-server-loader.generated.ts';

function dependencyRule(
	from: string,
	source: string,
	specifier: string,
	destination: { name: string; directory: string } | undefined,
	platform: Platform
): string | undefined {
	const to =
		specifier === '$chronos-platform-adapter' ? `apps/${platform}` : destination?.directory;
	if (from === to) return;
	const plugin = to?.startsWith('packages/plugins/') || specifier.startsWith('@chronos/plugin-');
	const native = isCapacitorModule(specifier);
	const host =
		to?.startsWith('apps/') ||
		native ||
		/^(?:#lib|\$app|\$env|\$service-worker|@sveltejs\/kit)(?:\/|$)/.test(specifier);
	switch (from) {
		case 'packages/core':
		case 'packages/codec-kit':
			if (to || host || plugin || /^(?:svelte(?:\/|$)|@sveltejs\/)/.test(specifier))
				return '平台无关的基础包不依赖其他工作区、宿主或界面框架';
			break;
		case 'packages/ui-kit':
			if (host || plugin) return 'ui-kit 不依赖宿主或业务插件';
			break;
		case 'apps/web':
		case 'apps/mobile':
			if (from === 'apps/web' && platform === 'web' && (to === 'apps/mobile' || native)) {
				if (
					source === mobileRegistry &&
					specifier === '../../../../mobile/src/http/mobile-plugin-server-registry'
				)
					return;
				return '纯 Web 不依赖原生适配器';
			}
			if (
				!plugin ||
				source === `${from}/package.json` ||
				/^apps\/[^/]+\/(?:scripts|config)\//.test(source)
			)
				return;
			if (source === serverRegistry && specifier === `${destination?.name}/server`) return;
			if (source === mobileRegistry && specifier === `${destination?.name}/mobile`) return;
			return '宿主运行时不直接依赖业务插件；生成注册表只导入对应声明入口';
		default:
			if (from.startsWith('packages/plugins/') && (host || plugin))
				return '插件通过公共契约使用宿主能力';
	}
}

export function checkBoundaries(root: string, target?: Platform): BoundaryViolation[] {
	using api = new API();
	root = resolve(root);
	const workspaces = readWorkspaces(root);
	const byDirectory = [...workspaces].sort((a, b) => b.directory.length - a.directory.length);
	const byName = new Map(workspaces.map((workspace) => [workspace.name, workspace]));
	function destination(source: string, specifier: string) {
		if (specifier.startsWith('.')) {
			const path = posix.join(posix.dirname(source), specifier);
			return byDirectory.find(
				({ directory }) => path === directory || path.startsWith(directory + '/')
			);
		}
		const name = specifier.split('/', specifier.startsWith('@') ? 2 : 1).join('/');
		return byName.get(name);
	}

	const targets = target ? [target] : platforms;
	const violations: BoundaryViolation[] = [];
	function check(from: string, source: string, specifier: string) {
		const to = destination(source, specifier.split('?', 1)[0]);
		for (const platform of targets) {
			const rule = dependencyRule(from, source, specifier, to, platform);
			if (!rule) continue;
			violations.push({ source, target: specifier, rule });
			break;
		}
	}

	const coreFiles: string[] = [];
	const modules = new Map<string, string[]>();
	function verbatimImports(directory: string) {
		const config = join(root, directory, 'tsconfig.json');
		if (existsSync(config))
			return api.parseConfigFile(config).options.verbatimModuleSyntax === true;
	}
	const rootVerbatim = verbatimImports('.') ?? false;
	for (const { directory, dependencies } of workspaces) {
		const verbatim = verbatimImports(directory) ?? rootVerbatim;
		for (const specifier of dependencies) check(directory, `${directory}/package.json`, specifier);
		for (const path of files(root, directory)) {
			const file = join(root, path);
			if (path.startsWith('packages/core/src/') && !path.endsWith('.svelte')) coreFiles.push(file);
			const edges: string[] = [];
			// Svelte removes type-only specifiers before Oxc receives the compiled component.
			const preserveImports = verbatim && !path.endsWith('.svelte');
			for (const script of scripts(file)) {
				for (const { specifier, runtime } of imports(api, script, file, preserveImports)) {
					check(directory, path, specifier);
					if (runtime) edges.push(specifier);
				}
			}
			if (!/\.d\.[mc]?ts$/.test(path)) modules.set(path, edges);
		}
	}
	const aliases = existsSync(join(root, 'packages'))
		? createChronosAlias(root).map(({ find, replacement }) => ({
				find,
				replacement: relative(root, replacement).replaceAll('\\', '/')
			}))
		: [];
	const cycles = new Map<string, BoundaryViolation>();
	for (const platform of targets) {
		for (const component of findImportCycles(modules, adapters[platform], aliases)) {
			const key = component.join('\n');
			const issue = cycles.get(key);
			if (issue) issue.rule += ` / ${platform}`;
			else
				cycles.set(key, {
					source: component[0],
					target: component.slice(1).join(', ') || component[0],
					rule: `静态运行时循环依赖 · ${platform}`
				});
		}
	}
	violations.push(...cycles.values());
	if (coreFiles.length) violations.push(...coreDomViolations(api, root, coreFiles));
	return violations;
}

const domGlobals = new Set([
	'window',
	'document',
	'navigator',
	'history',
	'location',
	'screen',
	'localStorage',
	'sessionStorage',
	'customElements',
	'getComputedStyle',
	'requestAnimationFrame',
	'cancelAnimationFrame',
	'matchMedia'
]);
const domType =
	/^(?:HTML|SVG|Document|Element|Node|Window|Navigator|Storage|CSSStyle|Location|History|Screen|ResizeObserver|MutationObserver|IntersectionObserver)/;

// Check declarations so local identifiers and DOM types used as contracts remain legal.
function coreDomViolations(api: API, root: string, files: string[]): BoundaryViolation[] {
	using program = api.createProgram(files, {
		target: ts.ScriptTarget.ES2022,
		allowJs: true,
		skipLibCheck: true,
		noEmit: true
	});
	const { checker } = program.getProject();
	const violations: BoundaryViolation[] = [];
	for (const file of files) {
		const source = program.getSourceFile(file);
		if (!source) throw new Error(`Missing core source file: ${file}`);
		const targets = new Set<string>();
		function visit(node: ts.Node) {
			if (ts.isTypeNode(node)) return;
			if (ts.isIdentifier(node) && (domGlobals.has(node.text) || domType.test(node.text))) {
				const symbol = checker.getSymbolAtLocation(node);
				if (symbol?.declarations.some((d) => d.path.endsWith('/lib.dom.d.ts')))
					targets.add(node.text);
			}
			if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
				const name = ts.isPropertyAccessExpression(node)
					? node.name.text
					: ts.isStringLiteralLikeNode(node.argumentExpression)
						? node.argumentExpression.text
						: undefined;
				if (name) {
					const symbol = checker.getPropertyOfType(
						checker.getTypeAtLocation(node.expression),
						name
					);
					if (
						symbol?.declarations.some((declaration) => {
							if (!declaration.path.endsWith('/lib.dom.d.ts')) return false;
							if (domGlobals.has(name) || domType.test(name)) return true;
							const parent = declaration.resolve()?.parent;
							return parent && ts.isInterfaceDeclaration(parent) && domType.test(parent.name.text);
						})
					)
						targets.add(name);
				}
			}
			node.forEachChild(visit);
		}
		visit(source);
		for (const target of targets) {
			violations.push({
				source: relative(root, file).replaceAll('\\', '/'),
				target,
				rule: 'core 不访问 DOM，由宿主适配器执行'
			});
		}
	}
	return violations;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const root = fileURLToPath(new URL('../..', import.meta.url));
	const violations = checkBoundaries(root);
	const lines = [
		...new Set(violations.map((entry) => `${entry.source} → ${entry.target}: ${entry.rule}`))
	];
	if (lines.length) {
		console.error(lines.join('\n'));
		process.exitCode = 1;
	} else console.log('Workspace boundaries verified (Web / Mobile).');
}
