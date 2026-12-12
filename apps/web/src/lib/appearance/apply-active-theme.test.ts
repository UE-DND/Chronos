import { describe, expect, it } from 'vite-plus/test';
import { ChronosEngine } from '@chronos/core';
import { createMockEnv } from '@chronos/core/test-utils';
import { m3DefaultTheme } from '@chronos/plugin-theme-m3';
const YUMEMITA_THEME_ID = 'yumemita';
import { applyActiveTheme } from './apply-active-theme';

function createFakeElement() {
	const classes = new Set<string>();
	const style = new Map<string, string>();
	return {
		classList: {
			add: (cls: string) => classes.add(cls),
			remove: (cls: string) => classes.delete(cls),
			toggle: (cls: string, force?: boolean) => {
				if (force) classes.add(cls);
				else classes.delete(cls);
			},
			contains: (cls: string) => classes.has(cls)
		},
		style: {
			setProperty: (name: string, value: string) => {
				style.set(name, value);
			},
			removeProperty: (name: string) => {
				style.delete(name);
			},
			[Symbol.iterator]: function* () {
				for (const key of style.keys()) yield key;
			}
		},
		getStyle: () => style
	} as unknown as HTMLElement & { getStyle: () => Map<string, string> };
}

describe('applyActiveTheme', () => {
	it('keeps plugin theme styling independent of the wallpaper', () => {
		const engine = new ChronosEngine({ env: createMockEnv().env });
		engine.themes.registerTheme(m3DefaultTheme);
		const themeHandle = engine.themes.registerTheme({
			...m3DefaultTheme,
			id: YUMEMITA_THEME_ID,
			className: 'theme-yumemita'
		});
		const target = createFakeElement();

		applyActiveTheme(engine, YUMEMITA_THEME_ID, false, {
			target
		});

		expect(target.classList.contains('theme-yumemita')).toBe(true);
		const originalStyles = new Map(target.getStyle());
		themeHandle.dispose();
		applyActiveTheme(engine, YUMEMITA_THEME_ID, false, { target });
		expect(target.classList.contains('theme-yumemita')).toBe(true);
		expect(target.getStyle()).toEqual(originalStyles);
		applyActiveTheme(engine, null, false, { target });
		expect(target.classList.contains('theme-yumemita')).toBe(false);
		expect(target.getStyle().size).toBe(0);
		engine.dispose();
	});

	it('applies className and workbench colors from ThemeContribution', () => {
		const engine = new ChronosEngine({ env: createMockEnv().env });

		engine.themes.registerTheme({
			id: 'custom-theme',
			name: () => 'Custom Theme',
			className: 'theme-custom',
			workbenchColors: {
				light: {
					'color.primary': '#123456',
					'shell.bottomTab.activeBackground': 'transparent'
				},
				dark: {
					'color.primary': '#abcdef'
				}
			}
		});

		const target = createFakeElement();
		const styleMap = (target as HTMLElement & { getStyle: () => Map<string, string> }).getStyle();

		applyActiveTheme(engine, 'custom-theme', false, {
			target
		});

		expect(target.classList.contains('theme-custom')).toBe(true);
		expect(styleMap.get('--color-primary')).toBe('#123456');
		expect(styleMap.get('--shell-bottom-tab-active-bg')).toBe('transparent');
		applyActiveTheme(engine, 'custom-theme', true, { target });
		expect(target.classList.contains('theme-custom')).toBe(true);
		expect(styleMap.get('--color-primary')).toBe('#abcdef');
		applyActiveTheme(engine, 'custom-theme', false, { target });
		expect(target.classList.contains('theme-custom')).toBe(true);
		expect(styleMap.get('--color-primary')).toBe('#123456');
		engine.themes.registerTheme(m3DefaultTheme);
		applyActiveTheme(engine, 'm3-default', false, { target });
		expect(target.classList.contains('theme-custom')).toBe(false);
		expect(styleMap.get('--color-primary')).toBe(
			m3DefaultTheme.workbenchColors.light['color.primary']
		);

		engine.dispose();
	});
});
