const STANDARD_COLOR_SUFFIXES = [
	'surface-dim',
	'surface-bright',
	'surface-container-lowest',
	'surface-container-low',
	'surface-container',
	'surface-container-highest',
	'on-surface-variant',
	'inverse-surface',
	'inverse-on-surface',
	'primary-fixed',
	'primary-fixed-dim',
	'on-primary-fixed',
	'on-primary-fixed-variant',
	'secondary-fixed',
	'secondary-fixed-dim',
	'on-secondary-fixed',
	'on-secondary-fixed-variant',
	'tertiary',
	'tertiary-dim',
	'on-tertiary',
	'tertiary-container',
	'on-tertiary-container',
	'tertiary-fixed',
	'tertiary-fixed-dim',
	'on-tertiary-fixed',
	'on-tertiary-fixed-variant',
	'error',
	'error-dim',
	'on-error',
	'error-container',
	'on-error-container',
	'shadow',
	'scrim',
	'on-on-primary',
	'tertiary-container-subtle',
	'on-tertiary-container-subtle',
	'error-container-subtle',
	'on-error-container-subtle',
	'surface',
	'on-surface',
	'primary',
	'on-primary',
	'surface-variant',
	'outline',
	'secondary',
	'primary-dim',
	'primary-container',
	'on-primary-container',
	'inverse-primary',
	'secondary-dim',
	'on-secondary',
	'secondary-container',
	'on-secondary-container',
	'primary-container-subtle',
	'on-primary-container-subtle',
	'secondary-container-subtle',
	'on-secondary-container-subtle',
	'outline-variant',
	'surface-container-high',
	'canvas',
	'ink',
	'border-subtle',
	'success',
	'warning',
	'danger'
] as const;

const CUSTOM_WORKBENCH_COLORS = {
	'shell.bottomTab.activeBackground': { cssVar: '--shell-bottom-tab-active-bg' },
	'shell.bottomTab.activeForeground': { cssVar: '--shell-bottom-tab-active-fg' },
	'shell.bottomBar.background': { cssVar: '--shell-bottom-bar-bg' },
	'shell.topBar.background': { cssVar: '--shell-top-bar-bg' },
	'leadingIcon.background': { cssVar: '--leading-icon-bg' },
	'leadingIcon.color': { cssVar: '--leading-icon-color' },
	'leadingIcon.backgroundPrimary': { cssVar: '--leading-icon-bg-primary' },
	'leadingIcon.colorPrimary': { cssVar: '--leading-icon-color-primary' },
	'leadingIcon.backgroundSecondary': { cssVar: '--leading-icon-bg-secondary' },
	'leadingIcon.colorSecondary': { cssVar: '--leading-icon-color-secondary' },
	'leadingIcon.backgroundTertiary': { cssVar: '--leading-icon-bg-tertiary' },
	'leadingIcon.colorTertiary': { cssVar: '--leading-icon-color-tertiary' },
	'leadingIcon.backgroundNeutral': { cssVar: '--leading-icon-bg-neutral' },
	'leadingIcon.colorNeutral': { cssVar: '--leading-icon-color-neutral' }
} as const satisfies Record<string, WorkbenchColorDefinition>;

export type WorkbenchColorKey =
	| `color.${(typeof STANDARD_COLOR_SUFFIXES)[number]}`
	| keyof typeof CUSTOM_WORKBENCH_COLORS;

export interface WorkbenchColorDefinition {
	cssVar: string;
	description?: string;
}

export const WORKBENCH_COLOR_REGISTRY = {
	...(Object.fromEntries(
		STANDARD_COLOR_SUFFIXES.map((k) => [`color.${k}`, { cssVar: `--color-${k}` }])
	) as Record<`color.${(typeof STANDARD_COLOR_SUFFIXES)[number]}`, WorkbenchColorDefinition>),
	...CUSTOM_WORKBENCH_COLORS
} as Record<WorkbenchColorKey, WorkbenchColorDefinition>;

/** Closed workbench color keys (VS Code–style semantic ids). */
export const WORKBENCH_COLOR_KEYS = Object.keys(
	WORKBENCH_COLOR_REGISTRY
) as readonly WorkbenchColorKey[];

const REGISTRY_KEY_SET = new Set<string>(WORKBENCH_COLOR_KEYS);

export function isWorkbenchColorKey(key: string): key is WorkbenchColorKey {
	return REGISTRY_KEY_SET.has(key);
}

export interface WorkbenchColorValidationResult {
	colors: Record<string, string>;
	warnings: string[];
	errors: string[];
}

function isValidCssColorValue(value: string): boolean {
	const trimmed = value.trim();
	if (!trimmed) return false;
	if (trimmed.includes('<') || trimmed.toLowerCase().includes('javascript:')) return false;
	return true;
}

export function validateWorkbenchColors(
	input: Record<string, string> | undefined,
	options?: { label?: string }
): WorkbenchColorValidationResult {
	const colors: Record<string, string> = {};
	const warnings: string[] = [];
	const errors: string[] = [];
	const label = options?.label ?? 'workbench colors';

	if (!input) return { colors, warnings, errors };

	for (const [key, value] of Object.entries(input)) {
		if (typeof value !== 'string') {
			errors.push(`${label}: invalid value for "${key}"`);
			continue;
		}
		if (!isValidCssColorValue(value)) {
			errors.push(`${label}: rejected unsafe or empty value for "${key}"`);
			continue;
		}
		if (!isWorkbenchColorKey(key)) {
			warnings.push(`${label}: unknown key "${key}" (ignored, like VS Code color themes)`);
			continue;
		}
		colors[key] = value.trim();
	}

	return { colors, warnings, errors };
}

function tokenKeyToWorkbenchColorKey(tokenKey: string): string {
	const kebab = tokenKey.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
	return `color.${kebab}`;
}

export function designTokensToWorkbenchColors(
	tokens: Record<string, string>
): Record<string, string> {
	const colors: Record<string, string> = {};
	for (const [key, value] of Object.entries(tokens)) {
		const colorKey = tokenKeyToWorkbenchColorKey(key);
		if (isWorkbenchColorKey(colorKey) && typeof value === 'string' && value.length > 0) {
			colors[colorKey] = value;
		}
	}
	return colors;
}

export function createWorkbenchColorsFromTokens(
	light: Record<string, string>,
	dark: Record<string, string>
): { light: Record<string, string>; dark: Record<string, string> } {
	return {
		light: designTokensToWorkbenchColors(light),
		dark: designTokensToWorkbenchColors(dark)
	};
}
