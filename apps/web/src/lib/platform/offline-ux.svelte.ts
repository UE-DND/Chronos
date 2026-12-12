import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
import { snackbar } from '#lib/components/ui/snackbar-state.svelte.ts';
import type { ConnectivityReader } from '#lib/platform/connectivity.svelte.ts';

const ONLINE_SNACKBAR_DURATION = 2000;

export type SnackbarFn = typeof snackbar;

export function applyOfflineUxTransition(
	online: boolean,
	previousOnline: boolean | undefined,
	snackbarFn: SnackbarFn
): boolean {
	if (previousOnline === undefined) {
		if (!online) snackbarFn(hostT('offline.snackbar.offline'));
		return online;
	}
	if (online === previousOnline) return previousOnline;
	if (online) snackbarFn(hostT('offline.snackbar.online'), undefined, ONLINE_SNACKBAR_DURATION);
	else snackbarFn(hostT('offline.snackbar.offline'));
	return online;
}

export function attachOfflineUx(
	connectivity: ConnectivityReader,
	snackbarFn: SnackbarFn = snackbar
): () => void {
	let previousOnline: boolean | undefined;
	return $effect.root(() => {
		$effect(() => {
			previousOnline = applyOfflineUxTransition(connectivity.isOnline, previousOnline, snackbarFn);
		});
	});
}
