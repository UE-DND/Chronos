import { posix } from 'node:path';
import type { ChronosAliasEntry } from '../resolve-chronos-aliases.ts';

const extensions = ['.ts', '.js', '.mts', '.mjs', '.cts', '.cjs', '.tsx', '.jsx'];

/** Group mutually dependent modules once, even when they share several cycles. */
export function findImportCycles(
	modules: ReadonlyMap<string, string[]>,
	adapter: string,
	aliases: readonly ChronosAliasEntry[]
): string[][] {
	function packageSource(specifier: string): string | undefined {
		for (const { find, replacement } of aliases) {
			if (typeof find === 'string' && find.endsWith('/*')) {
				const prefix = find.slice(0, -1);
				if (specifier.startsWith(prefix))
					return replacement.replace('*', specifier.slice(prefix.length));
			} else if (typeof find === 'string' ? find === specifier : find.test(specifier))
				return replacement;
		}
	}

	function resolve(source: string, specifier: string): string | undefined {
		let path: string | undefined;
		if (specifier.startsWith('.')) path = posix.join(posix.dirname(source), specifier);
		else if (specifier.startsWith('#lib/'))
			path = posix.join('apps/web/src/lib', specifier.slice(5));
		else if (specifier === '$chronos-platform-adapter') path = adapter;
		else path = packageSource(specifier);
		if (!path) return;
		if (modules.has(path)) return path;
		for (const base of [path, path + '/index']) {
			for (const extension of extensions)
				if (modules.has(base + extension)) return base + extension;
		}
	}

	// Tarjan's algorithm. A component closes when no member reaches an earlier active module.
	const seen = new Map<string, { index: number; active: boolean }>();
	const stack: string[] = [];
	const cycles: string[][] = [];
	function visit(file: string): number {
		const index = seen.size;
		seen.set(file, { index, active: true });
		stack.push(file);
		let low = index;
		let selfImport = false;
		for (const specifier of modules.get(file)!) {
			const dependency = resolve(file, specifier);
			if (!dependency) continue;
			// Recursive Svelte 5 components import themselves.
			if (dependency === file && !file.endsWith('.svelte')) selfImport = true;
			const entry = seen.get(dependency);
			if (!entry) low = Math.min(low, visit(dependency));
			else if (entry.active) low = Math.min(low, entry.index);
		}
		if (low === index) {
			const component = stack.splice(stack.lastIndexOf(file));
			for (const member of component) seen.get(member)!.active = false;
			if (component.length > 1 || selfImport) cycles.push(component.sort());
		}
		return low;
	}
	for (const file of modules.keys()) if (!seen.has(file)) visit(file);
	return cycles;
}
