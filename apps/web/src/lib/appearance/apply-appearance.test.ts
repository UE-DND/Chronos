import { describe, expect, it, vi } from 'vite-plus/test';
import { ChronosEngine, type ThemeContribution } from '@chronos/core';
import { createMockEnv } from '@chronos/core/test-utils';
import { applyActiveTheme } from './apply-active-theme';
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

	it('diff-applies root theme variables without clearing unchanged properties', async () => {
		const { env } = createMockEnv();
		const engine = new ChronosEngine({ env });
		await engine.init();
		engine.themes.registerTheme({
			id: 'theme-a',
			name: 'A',
			className: 'theme-a-cls',
			workbenchColors: {
				light: { 'color.primary': '#111111', 'color.surface': '#fafafa' },
				dark: { 'color.primary': '#eeeeee', 'color.surface': '#121212' }
			}
		});
		const classes = new Set<string>();
		const vars = new Map<string, string>();
		const setProperty = vi.fn((key: string, value: string) => {
			vars.set(key, value);
		});
		const removeProperty = vi.fn((key: string) => {
			vars.delete(key);
		});
		const el = {
			classList: {
				contains: (name: string) => classes.has(name),
				add: (name: string) => classes.add(name),
				remove: (name: string) => classes.delete(name),
				toggle: (name: string, force?: boolean) => {
					if (force) classes.add(name);
					else classes.delete(name);
				}
			},
			style: {
				get length() {
					return vars.size;
				},
				item: (index: number) => [...vars.keys()][index] ?? '',
				getPropertyValue: (key: string) => vars.get(key) ?? '',
				setProperty,
				removeProperty
			}
		} as unknown as HTMLElement;

		applyActiveTheme(engine, 'theme-a', false, { target: el });
		expect(vars.get('--color-primary')).toBe('#111111');
		expect(vars.get('--color-surface')).toBe('#fafafa');
		expect(classes.has('theme-a-cls')).toBe(true);

		setProperty.mockClear();
		removeProperty.mockClear();
		applyActiveTheme(engine, 'theme-a', false, { target: el });
		expect(setProperty).not.toHaveBeenCalled();
		expect(removeProperty).not.toHaveBeenCalled();

		// Switching to dark updates changed values in-place without removing shared keys first.
		applyActiveTheme(engine, 'theme-a', true, { target: el });
		expect(vars.get('--color-primary')).toBe('#eeeeee');
		expect(vars.get('--color-surface')).toBe('#121212');
		expect(removeProperty).not.toHaveBeenCalled();

		// Clearing theme removes all managed properties and theme class.
		applyActiveTheme(engine, null, true, { target: el });
		expect(vars.size).toBe(0);
		expect(classes.has('theme-a-cls')).toBe(false);
		expect(classes.has('chronos-theme-active')).toBe(false);
		engine.dispose();
	});
});
