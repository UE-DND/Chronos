import { expect, it } from 'vite-plus/test';
import {
	createThemeFromColorJson,
	createWorkbenchColorsFromTokens,
	parseColorThemeJson
} from '@chronos/core';
import { buildM3Tokens } from '../src/m3-theme';
import { m3DefaultTheme } from '../src/index';
import colorsJson from '../theme-m3.colors.json';

it('ships the same theme identity and colors through the profile and market', () => {
	const theme = createThemeFromColorJson(parseColorThemeJson(colorsJson));
	expect(theme.id).toBe(m3DefaultTheme.id);
	expect(theme.workbenchColors).toEqual(m3DefaultTheme.workbenchColors);
	expect(theme.workbenchColors).toEqual(
		createWorkbenchColorsFromTokens(buildM3Tokens('light'), buildM3Tokens('dark'))
	);
});
