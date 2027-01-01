import { describe, expect, it, vi } from 'vite-plus/test';
import type { ThemeContribution } from '@chronos/core';
import { applyAppearance, type ApplyAppearanceInput } from './apply-appearance';

function target() {
	const values = new Map<string, string>();
	const el = {
		classList: { toggle: vi.fn() },
		style: { colorScheme: '', setProperty: (key: string, value: string) => values.set(key, value) }
	} as unknown as HTMLElement;
	return { el, values };
}
const palette = [{ background: '#123456', foreground: '#ffffff' }];
function input(
	resolveWallpaperColors?: ThemeContribution['resolveWallpaperColors']
): ApplyAppearanceInput {
	return {
		wallpaperColorEnabled: true,
		isDark: false,
		wallpaperUri: 'blob:wallpaper',
		activeThemeId: 'non-m3',
		themePaletteEntries: palette,
		theme: {
			id: 'non-m3',
			name: 'Custom',
			workbenchColors: { light: {}, dark: {} },
			resolveWallpaperColors
		}
	};
}
const readPixels = async () => new Uint8ClampedArray([255, 0, 0, 255]);
describe('theme-owned wallpaper colors', () => {
	it.each(['success', 'failure', 'cancel'])(
		'retains rendered colors until replacement settles: %s',
		async (outcome) => {
			const { el, values } = target();
			values.set('--color-primary', '#112233');
			const pending = Promise.withResolvers<{ workbenchColors: Record<string, string> }>();
			const started = Promise.withResolvers<void>();
			const ac = new AbortController();
			const applyBaseTheme = vi.fn(() => values.set('--color-primary', '#445566'));
			const task = applyAppearance(
				input(() => {
					started.resolve();
					return pending.promise;
				}),
				{ target: el, readPixels, signal: ac.signal, applyBaseTheme }
			);
			await started.promise;
			expect(values.get('--color-primary')).toBe('#112233');
			expect(applyBaseTheme).not.toHaveBeenCalled();
			if (outcome === 'cancel') ac.abort();
			if (outcome === 'failure') pending.reject(new Error('failed'));
			else pending.resolve({ workbenchColors: { 'color.primary': '#778899' } });
			if (outcome === 'cancel') {
				await expect(task).rejects.toMatchObject({ name: 'AbortError' });
				expect(applyBaseTheme).not.toHaveBeenCalled();
				expect(values.get('--color-primary')).toBe('#112233');
			} else {
				await task;
				expect(applyBaseTheme).toHaveBeenCalledTimes(1);
				expect(values.get('--color-primary')).toBe(outcome === 'success' ? '#778899' : '#445566');
			}
		}
	);
	it.each([
		'missing-image',
		'disabled',
		'no-capability',
		'decode-failure',
		'plugin-failure',
		'invalid-result'
	])('keeps the selected theme base for %s', async (kind) => {
		const { el, values } = target();
		const resolver = vi.fn(() => {
			if (kind === 'plugin-failure') throw new Error('plugin failed');
			return { workbenchColors: { 'unknown.color': 'red' } };
		});
		const state = input(kind === 'no-capability' ? undefined : resolver);
		if (kind === 'missing-image') state.wallpaperUri = null;
		if (kind === 'disabled') state.wallpaperColorEnabled = false;
		const result = await applyAppearance(state, {
			target: el,
			readPixels:
				kind === 'decode-failure'
					? async () => {
							throw new Error('decode failed');
						}
					: readPixels
		});
		expect(result.coursePalette).toEqual(palette);
		expect(values.size).toBe(0);
	});
	it.each(['cancel', 'replace'])('does not commit a late result after %s', async (kind) => {
		const { el, values } = target();
		const pending = Promise.withResolvers<{ workbenchColors: Record<string, string> }>();
		const started = Promise.withResolvers<void>();
		const ac = new AbortController();
		let current = true;
		const task = applyAppearance(
			input(() => {
				started.resolve();
				return pending.promise;
			}),
			{ target: el, readPixels, signal: ac.signal, isCurrent: () => current }
		);
		await started.promise;
		if (kind === 'cancel') ac.abort();
		else current = false;
		pending.resolve({ workbenchColors: { 'color.primary': '#ff0000' } });
		await expect(task).rejects.toMatchObject({ name: 'AbortError' });
		expect(values.size).toBe(0);
	});
});
