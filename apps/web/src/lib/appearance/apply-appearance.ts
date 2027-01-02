import { applyWorkbenchColors } from './apply-workbench-colors';
import type { CoursePaletteEntry, ThemeContribution } from '@chronos/core';
import { COURSE_PALETTE_ENTRIES, validateWorkbenchColors } from '@chronos/core';

export type ApplyAppearanceInput = {
	wallpaperColorEnabled: boolean;
	isDark: boolean;
	wallpaperUri: string | null;
	activeThemeId: string | null;
	theme?: ThemeContribution;
	themePaletteEntries?: readonly CoursePaletteEntry[] | null;
};

function syncThemeChrome(target: HTMLElement) {
	if (typeof document === 'undefined' || target !== document.documentElement) return;
	// Prefer the inline custom property written by applyActiveTheme/applyWorkbenchColors
	// to avoid triggering a forced synchronous full-document style recalculation.
	const inlineColor =
		typeof target.style.getPropertyValue === 'function'
			? target.style.getPropertyValue('--color-surface').trim()
			: '';
	const color = inlineColor || getComputedStyle(target).getPropertyValue('--color-surface').trim();
	if (!color) return;
	const meta = document.querySelector('meta[name="theme-color"]');
	if (meta && meta.getAttribute('content') !== color) meta.setAttribute('content', color);
}

export async function applyAppearance(
	input: ApplyAppearanceInput,
	options: {
		target?: HTMLElement;
		readPixels?: (uri: string, signal: AbortSignal) => Promise<Uint8ClampedArray>;
		signal?: AbortSignal;
		isCurrent?: () => boolean;
		applyBaseTheme?: () => void;
	} = {}
): Promise<{ coursePalette: readonly CoursePaletteEntry[] }> {
	const target =
		options.target ?? (typeof document === 'undefined' ? undefined : document.documentElement);
	const signal = options.signal ?? new AbortController().signal;
	const readPixels = options.readPixels;
	const wallpaperUri = input.wallpaperUri;
	const resolveWallpaperColors = input.theme?.resolveWallpaperColors;
	const basePalette = input.themePaletteEntries?.length
		? input.themePaletteEntries
		: COURSE_PALETTE_ENTRIES;
	const check = () => {
		signal.throwIfAborted();
		if (options.isCurrent && !options.isCurrent())
			throw new DOMException('Stale theme', 'AbortError');
	};
	check();
	const commitBase = () => {
		check();
		options.applyBaseTheme?.();
		if (target) {
			if (!target.classList.contains || target.classList.contains('dark') !== input.isDark) {
				target.classList.toggle('dark', input.isDark);
			}
			const scheme = input.isDark ? 'dark' : 'light';
			if (target.style.colorScheme !== scheme) {
				target.style.colorScheme = scheme;
			}
			syncThemeChrome(target);
		}
	};
	const shouldSampleWallpaper =
		target !== undefined &&
		input.wallpaperColorEnabled &&
		wallpaperUri !== null &&
		wallpaperUri.length > 0 &&
		resolveWallpaperColors !== undefined &&
		readPixels !== undefined;
	if (!shouldSampleWallpaper) {
		commitBase();
		return { coursePalette: basePalette };
	}
	try {
		const pixels = await readPixels(wallpaperUri, signal);
		check();
		// Image decoding often resolves in a microtask immediately after the
		// preference update. Let the browser paint that update before running the
		// theme's synchronous quantizer on the main thread.
		await new Promise<void>((resolve) => setTimeout(resolve, 0));
		check();
		const result = await resolveWallpaperColors({
			pixels,
			mode: input.isDark ? 'dark' : 'light',
			signal
		});
		check();
		const validated = validateWorkbenchColors(result.workbenchColors);
		if (
			validated.errors.length ||
			validated.warnings.length ||
			!Object.keys(validated.colors).length
		)
			throw new Error('Invalid wallpaper colors');
		if (
			result.coursePalette?.some(
				(color) =>
					!color || typeof color.background !== 'string' || typeof color.foreground !== 'string'
			)
		)
			throw new Error('Invalid wallpaper course palette');
		commitBase();
		applyWorkbenchColors(target, validated.colors);
		syncThemeChrome(target);
		return { coursePalette: result.coursePalette?.length ? result.coursePalette : basePalette };
	} catch (error) {
		check();
		console.warn('[appearance] Theme wallpaper colors failed', error);
		commitBase();
		return { coursePalette: basePalette };
	}
}
