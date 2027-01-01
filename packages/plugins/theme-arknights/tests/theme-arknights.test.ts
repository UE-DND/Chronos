import { describe, expect, it } from 'vite-plus/test';
import colorsJson from '../theme-arknights.colors.json';

describe('@chronos/plugin-theme-arknights', () => {
	it('keeps text readable on navigation, actions, surfaces and courses', () => {
		const luminance = (hex: string) => {
			const channels = hex
				.slice(1)
				.match(/../g)!
				.map((channel) => {
					const value = parseInt(channel, 16) / 255;
					return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
				});
			return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
		};
		const contrast = (foreground: string, background: string) => {
			const values = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
			return (values[1]! + 0.05) / (values[0]! + 0.05);
		};
		for (const mode of ['light', 'dark'] as const) {
			const colors = colorsJson.variants[mode].colors;
			for (const [foreground, background] of [
				[colors['color.on-surface'], colors['color.surface']],
				[colors['color.on-surface-variant'], colors['color.surface-container-low']],
				[colors['color.on-primary'], colors['color.primary']],
				[colors['color.on-tertiary'], colors['color.tertiary']],
				[colors['color.on-tertiary'], colors['color.tertiary-dim']],
				[colors['color.inverse-on-surface'], colors['color.inverse-surface']],
				[colors['shell.bottomTab.activeForeground'], colors['shell.bottomTab.activeBackground']],
				...colorsJson.coursePalette[mode].map(({ foreground, background }) => [
					foreground,
					background
				])
			]) {
				expect(
					contrast(foreground!, background!),
					`${mode}: ${foreground} on ${background}`
				).toBeGreaterThanOrEqual(4.5);
			}
		}
	});
});
