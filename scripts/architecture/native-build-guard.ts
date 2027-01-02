import type { Plugin } from 'vite';

/** Match both bare package imports and resolved paths, including pnpm's encoded scope. */
export function isCapacitorModule(id: string): boolean {
	return /(?:^|node_modules\/|\.pnpm\/)@capacitor(?:-[\w-]+)?(?:\/|\+)/.test(
		id.replaceAll('\\', '/')
	);
}

export function assertWebModuleGraph(ids: Iterable<string>): void {
	const native = [...ids].filter(isCapacitorModule);
	if (native.length)
		throw new Error(`Pure Web build includes native dependencies:\n${native.join('\n')}`);
}

/** Check the resolved graph, including native dependencies hidden behind external libraries. */
export function nativeBuildGuard(mobile: boolean): Plugin {
	return {
		name: 'chronos-native-build-guard',
		apply: 'build',
		generateBundle() {
			if (!mobile) assertWebModuleGraph(this.getModuleIds());
		}
	};
}
