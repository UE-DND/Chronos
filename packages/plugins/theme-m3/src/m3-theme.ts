import {
	argbFromRgb,
	ContrastCurve,
	DynamicColor,
	DynamicScheme,
	Hct,
	MaterialDynamicColors,
	QuantizerCelebi,
	Score,
	TonalPalette,
	Variant
} from '@ktibow/material-color-utilities-nightly';
import type { CoursePaletteEntry } from '@chronos/core';

const BRAND_SOURCE_ARGB = 0xff0068b7;
const MAX_COURSE_COLORS = 6;

/** M3 theme defaults, owned by this plugin. */
export const M3_BASE_COLORS = {
	light: {
		canvas: '#f2f2f2',
		ink: '#0b1f33',
		'border-subtle': '#d4d8dd',
		surface: '#ffffff',
		'surface-dim': '#dcdcdc',
		'surface-bright': '#fbfbfb',
		'surface-container': '#ffffff',
		'surface-container-low': '#f1f2f4',
		'surface-container-high': '#edeff2',
		'surface-container-highest': '#e0e2e6',
		outline: '#cbd1d9',
		'outline-variant': '#dde1e6',
		success: '#15803d',
		warning: '#b45309',
		danger: '#e60012'
	},
	dark: {
		canvas: '#171717',
		ink: '#f8fafc',
		'border-subtle': '#3f424a',
		surface: '#282a31',
		'surface-dim': '#101010',
		'surface-bright': '#34373f',
		'surface-container': '#282a31',
		'surface-container-low': '#17191d',
		'surface-container-high': '#34373f',
		'surface-container-highest': '#3b3e47',
		outline: '#4a5468',
		'outline-variant': '#3f424a',
		success: '#4ade80',
		warning: '#fb923c',
		danger: '#e60012'
	}
} as const satisfies Record<'light' | 'dark', Record<string, string>>;

export type ChronosHostColorKey = keyof typeof M3_BASE_COLORS.light;

const materialColors = new MaterialDynamicColors();

function createSubtlePair(
	role: string,
	palette: (s: DynamicScheme) => TonalPalette
): [DynamicColor, DynamicColor] {
	const bg = DynamicColor.fromPalette({
		name: `${role}_container_subtle`,
		palette,
		isBackground: true,
		background: (s) => materialColors.highestSurface(s),
		contrastCurve: () => undefined
	});
	const fg = DynamicColor.fromPalette({
		name: `on_${role}_container_subtle`,
		palette,
		background: () => bg,
		contrastCurve: () => new ContrastCurve(6, 6, 7, 11)
	});
	return [bg, fg];
}

const allDynamicColors = [
	...materialColors.allColors.filter((c) => c.name !== 'background' && c.name !== 'on_background'),
	materialColors.shadow(),
	materialColors.scrim(),
	DynamicColor.fromPalette({
		name: 'on_on_primary',
		palette: (s) => s.primaryPalette,
		background: () => materialColors.onPrimary(),
		contrastCurve: () => new ContrastCurve(6, 6, 7, 11)
	}),
	...createSubtlePair('primary', (s) => s.primaryPalette),
	...createSubtlePair('secondary', (s) => s.secondaryPalette),
	...createSubtlePair('tertiary', (s) => s.tertiaryPalette),
	...createSubtlePair('error', (s) => s.errorPalette)
];

const ACCENT_ALIASES = [
	{ name: 'brand', source: 'primary' },
	{ name: 'brand-muted', source: 'primary-container-subtle' },
	{ name: 'soft-blue', source: 'inverse-primary' }
] as const;

function argbToHex(argb: number): string {
	const hex = (argb & 0xffffff).toString(16).padStart(6, '0');
	return hex[0] === hex[1] && hex[2] === hex[3] && hex[4] === hex[5]
		? `#${hex[0]}${hex[2]}${hex[4]}`
		: `#${hex}`;
}

function parseHexColor(hex: string): number | null {
	const cleaned = hex.replace('#', '').trim();
	if (cleaned.length === 3) {
		const [r, g, b] = cleaned;
		return Number.parseInt(`ff${r}${r}${g}${g}${b}${b}`, 16);
	}
	if (cleaned.length === 6) return Number.parseInt(`ff${cleaned}`, 16);
	if (cleaned.length === 8) return Number.parseInt(cleaned, 16);
	return null;
}

function createDynamicScheme(sourceArgb: number, isDark: boolean): DynamicScheme {
	return new DynamicScheme({
		sourceColorHcts: [Hct.fromInt(sourceArgb)],
		variant: Variant.TONAL_SPOT,
		contrastLevel: 0,
		specVersion: '2025',
		isDark
	});
}

export function schemeAccentCssVars(sourceArgb: number, isDark: boolean): Record<string, string> {
	const scheme = createDynamicScheme(sourceArgb, isDark);
	const vars: Record<string, string> = {};
	for (const color of allDynamicColors) {
		const kebabCase = color.name.replaceAll('_', '-');
		if (/primary|secondary|tertiary/.test(kebabCase)) {
			vars[`--color-${kebabCase}`] = argbToHex(color.getArgb(scheme));
		}
	}
	for (const alias of ACCENT_ALIASES) {
		const source = vars[`--color-${alias.source}`];
		if (source) vars[`--color-${alias.name}`] = source;
	}
	return vars;
}

export function coursePaletteFromSources(argbs: number[]): CoursePaletteEntry[] {
	const entries: CoursePaletteEntry[] = [];
	const seen = new Set<string>();

	function pushTones(palettes: readonly TonalPalette[]) {
		for (const tone of [90, 80]) {
			for (const palette of palettes) {
				if (entries.length >= MAX_COURSE_COLORS) return;
				const background = argbToHex(palette.tone(tone));
				if (seen.has(background)) continue;
				seen.add(background);
				entries.push({ background, foreground: argbToHex(palette.tone(10)) });
			}
		}
	}

	pushTones(argbs.map((argb) => TonalPalette.fromInt(argb)));
	if (entries.length < MAX_COURSE_COLORS) {
		const scheme = createDynamicScheme(argbs[0] ?? BRAND_SOURCE_ARGB, false);
		pushTones([scheme.primaryPalette, scheme.secondaryPalette, scheme.tertiaryPalette]);
	}
	return entries;
}

export function buildM3Tokens(mode: 'light' | 'dark', seedColor?: string): Record<string, string> {
	const sourceArgb = (seedColor ? parseHexColor(seedColor) : null) ?? BRAND_SOURCE_ARGB;
	const scheme = createDynamicScheme(sourceArgb, mode === 'dark');
	const tokens: Record<string, string> = {};
	for (const color of allDynamicColors) {
		tokens[color.name.replaceAll('_', '-')] = argbToHex(color.getArgb(scheme));
	}
	Object.assign(tokens, M3_BASE_COLORS[mode]);
	return {
		onSurface: tokens['on-surface'],
		onPrimary: tokens['on-primary'],
		surfaceVariant: tokens['surface-container-low'],
		...tokens
	};
}

export function colorsFromImageBytes(bytes: Uint8ClampedArray): {
	seed: number;
	ranked: number[];
} {
	const pixels: number[] = [];
	for (let i = 0; i < bytes.length; i += 4) {
		if (bytes[i + 3] === 255) pixels.push(argbFromRgb(bytes[i], bytes[i + 1], bytes[i + 2]));
	}
	const ranked = Score.score(QuantizerCelebi.quantize(pixels, 128), { desired: 6 });
	return { seed: ranked[0], ranked };
}
