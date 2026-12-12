import { createStorageNamespace, PREFERENCE_STORAGE_KEYS } from '@chronos/core';

export const REDUCE_MOTION_CLASS = 'reduce-motion';

export function readStoredPreferenceRaw(storageKey: string): string | null | undefined {
	if (typeof window === 'undefined') return undefined;
	try {
		const base =
			typeof document !== 'undefined' ? (document.documentElement?.dataset?.chronosBase ?? '') : '';
		return localStorage.getItem(createStorageNamespace(base).key(storageKey));
	} catch {
		return null;
	}
}

export function isReduceMotionEnabled(): boolean {
	const raw = readStoredPreferenceRaw(PREFERENCE_STORAGE_KEYS.reduceMotionEnabled);
	return raw === '1' || raw === 'true';
}

export function systemPrefersReducedMotion(): boolean {
	if (typeof window === 'undefined') return false;
	try {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	} catch {
		return false;
	}
}

export function isReducedMotionActive(): boolean {
	return isReduceMotionEnabled() || systemPrefersReducedMotion();
}

export function applyReduceMotionClass(enabled: boolean, target?: HTMLElement): void {
	if (typeof document === 'undefined') return;
	(target ?? document.documentElement).classList.toggle(REDUCE_MOTION_CLASS, enabled);
}
