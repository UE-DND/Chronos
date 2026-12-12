import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
import { applyOfflineUxTransition } from './offline-ux.svelte';

describe('applyOfflineUxTransition', () => {
	const snackbarFn = vi.fn();

	beforeEach(() => {
		snackbarFn.mockClear();
	});

	it('shows offline snackbar on first attach when already offline', () => {
		expect(applyOfflineUxTransition(false, undefined, snackbarFn)).toBe(false);
		expect(snackbarFn).toHaveBeenCalledWith(hostT('offline.snackbar.offline'));
	});

	it('does not show snackbar on first attach when online', () => {
		expect(applyOfflineUxTransition(true, undefined, snackbarFn)).toBe(true);
		expect(snackbarFn).not.toHaveBeenCalled();
	});

	it('shows snackbar when going offline', () => {
		expect(applyOfflineUxTransition(false, true, snackbarFn)).toBe(false);
		expect(snackbarFn).toHaveBeenCalledWith(hostT('offline.snackbar.offline'));
	});

	it('shows snackbar when going back online', () => {
		expect(applyOfflineUxTransition(true, false, snackbarFn)).toBe(true);
		expect(snackbarFn).toHaveBeenCalledWith(hostT('offline.snackbar.online'), undefined, 2000);
	});

	it('does not show snackbar when staying online', () => {
		expect(applyOfflineUxTransition(true, true, snackbarFn)).toBe(true);
		expect(snackbarFn).not.toHaveBeenCalled();
	});
});
