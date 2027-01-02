import type { ChronosEngine } from '@chronos/core';
import {
	isWorkbenchColorKey,
	resolveThemeWorkbenchColors,
	WORKBENCH_COLOR_REGISTRY
} from '@chronos/core';

interface AppliedThemeState {
	themeClass: string | null;
	customVarKeys: Set<string>;
}

const appliedStates = new WeakMap<HTMLElement, AppliedThemeState>();

function isManagedThemeVar(prop: string): boolean {
	return (
		prop.startsWith('--color-') ||
		prop.startsWith('--period-') ||
		prop.startsWith('--leading-') ||
		prop.startsWith('--shell-')
	);
}

function diffApplyThemeStyles(
	target: HTMLElement,
	nextThemeClass: string | null,
	nextVars: Map<string, string>
): void {
	let state = appliedStates.get(target);
	if (!state) {
		state = { themeClass: null, customVarKeys: new Set() };
		appliedStates.set(target, state);
	}

	if (state.themeClass && state.themeClass !== nextThemeClass) {
		target.classList.remove(state.themeClass);
	}
	if (nextThemeClass && state.themeClass !== nextThemeClass) {
		target.classList.add(nextThemeClass);
	}
	state.themeClass = nextThemeClass;

	for (const key of state.customVarKeys) {
		if (!nextVars.has(key)) {
			target.style.removeProperty(key);
		}
	}

	// Remove any theme/wallpaper inline vars not in the next set (e.g. from wallpaper color extraction).
	const style = target.style;
	if (typeof style.length === 'number' && typeof style.item === 'function') {
		for (let i = style.length - 1; i >= 0; i--) {
			const prop = style.item(i);
			if (prop && isManagedThemeVar(prop) && !nextVars.has(prop)) {
				style.removeProperty(prop);
			}
		}
	}

	const canRead = typeof style.getPropertyValue === 'function';
	const nextKeys = new Set<string>();
	for (const [cssVar, value] of nextVars) {
		if (!canRead || style.getPropertyValue(cssVar) !== value) {
			style.setProperty(cssVar, value);
		}
		nextKeys.add(cssVar);
	}
	state.customVarKeys = nextKeys;
}

export function applyActiveTheme(
	engine: ChronosEngine,
	activeThemeId: string | null,
	isDark: boolean,
	options?: { target?: HTMLElement }
): void {
	const el =
		options?.target ?? (typeof document !== 'undefined' ? document.documentElement : undefined);
	if (!el) return;

	const theme = engine.themes.getTheme(activeThemeId);
	// Keep the last rendered colors while an active theme is being replaced.
	// An explicit null selection still clears the theme.
	if (activeThemeId && !theme) return;

	const hasTheme = Boolean(theme);
	if (!el.classList.contains || el.classList.contains('chronos-theme-active') !== hasTheme) {
		el.classList.toggle('chronos-theme-active', hasTheme);
	}

	if (!theme) {
		diffApplyThemeStyles(el, null, new Map());
		return;
	}

	const mode = isDark ? 'dark' : 'light';
	const workbenchColors = resolveThemeWorkbenchColors(theme, mode);
	const nextVars = new Map<string, string>();
	for (const [key, value] of Object.entries(workbenchColors)) {
		if (!isWorkbenchColorKey(key)) continue;
		nextVars.set(WORKBENCH_COLOR_REGISTRY[key].cssVar, value);
	}
	diffApplyThemeStyles(el, theme.className ?? null, nextVars);
}
