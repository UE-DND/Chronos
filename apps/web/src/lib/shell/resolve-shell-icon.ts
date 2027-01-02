import { SHELL_ICON_MAP } from '#lib/boot/mine-icons.ts';
import {
	resolveShellIconFromMap,
	shellIconSizeClass,
	type ResolvedShellIcon
} from './tab-bar-icons.ts';

export { shellIconSizeClass, type ResolvedShellIcon };

export function resolveShellIcon(ref: unknown): ResolvedShellIcon | undefined {
	return resolveShellIconFromMap(ref, SHELL_ICON_MAP);
}
