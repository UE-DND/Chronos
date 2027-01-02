import { COURSE_PALETTE_ENTRIES, type CoursePaletteEntry } from '@chronos/core';
import type { CoursePaletteRef } from '#lib/services/course-presentation-port.ts';
import { getAppEngine } from '#lib/services/app-engine.ts';
import { createWallpaperPixelReader } from '#lib/wallpaper/wallpaper-theme.ts';
import { applyAppearance, type ApplyAppearanceInput } from './apply-appearance';
import { applyActiveTheme } from './apply-active-theme';

function samePalette(
	a: readonly CoursePaletteEntry[] | null | undefined,
	b: readonly CoursePaletteEntry[] | null | undefined
): boolean {
	if (a === b) return true;
	if (!a || !b || a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) {
		if (a[i].background !== b[i].background || a[i].foreground !== b[i].foreground) return false;
	}
	return true;
}

export function createAppearance(paletteRef: CoursePaletteRef, onPaletteChanged?: () => void) {
	let coursePalette = $state.raw<readonly CoursePaletteEntry[]>(COURSE_PALETTE_ENTRIES);
	const readPixels = createWallpaperPixelReader();
	let pending: AbortController | undefined;
	let lastApplied: ApplyAppearanceInput | null = null;
	async function apply(input: ApplyAppearanceInput, signal?: AbortSignal) {
		if (typeof document === 'undefined') return;
		// A missing selected instance is a temporary replacement gap.
		if (input.activeThemeId && !input.theme) return;
		if (
			lastApplied &&
			lastApplied.activeThemeId === input.activeThemeId &&
			lastApplied.theme === input.theme &&
			lastApplied.isDark === input.isDark &&
			lastApplied.wallpaperColorEnabled === input.wallpaperColorEnabled &&
			lastApplied.wallpaperUri === input.wallpaperUri &&
			samePalette(lastApplied.themePaletteEntries, input.themePaletteEntries)
		) {
			return;
		}
		pending?.abort();
		const task = new AbortController();
		pending = task;
		const combined = signal ? AbortSignal.any([signal, task.signal]) : task.signal;
		combined.throwIfAborted();
		lastApplied = null;
		try {
			const result = await applyAppearance(input, {
				target: document.documentElement,
				readPixels,
				applyBaseTheme: () => applyActiveTheme(getAppEngine(), input.activeThemeId, input.isDark),
				isCurrent: () => getAppEngine().themes.getTheme(input.activeThemeId) === input.theme,
				signal: combined
			});
			if (combined.aborted) return;
			lastApplied = { ...input };
			const paletteChanged =
				coursePalette !== result.coursePalette || paletteRef.current !== result.coursePalette;
			coursePalette = result.coursePalette;
			paletteRef.current = result.coursePalette;
			if (paletteChanged) onPaletteChanged?.();
		} catch (error) {
			if (!combined.aborted && !(error instanceof DOMException && error.name === 'AbortError'))
				throw error;
		}
	}
	function destroy() {
		pending?.abort();
		lastApplied = null;
	}
	return {
		get coursePalette() {
			return coursePalette;
		},
		apply,
		destroy
	};
}
