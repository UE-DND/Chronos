import type { HostMessageKey } from '#lib/i18n/host-messages/meta.ts';
import { HOST_UI_PLUGIN_ID } from '#lib/i18n/host-messages/meta.ts';
import {
	onHostLocaleMessagesLoaded,
	registerHostLocaleSyncIfAvailable
} from '#lib/i18n/host-messages/loader.ts';
import { getAppEngine } from '#lib/services/app-engine.ts';
import { untrack } from 'svelte';

let localeVersion = $state(0);
let configured = false;

onHostLocaleMessagesLoaded(() => {
	localeVersion++;
});

export function configureHostI18n(options: {
	onLocaleChanged: (handler: () => void) => { dispose: () => void };
}): void {
	if (configured) return;
	configured = true;
	options.onLocaleChanged(() => {
		localeVersion++;
	});
}

export function hostT(key: HostMessageKey, params?: Record<string, unknown>): string {
	const _localeVersion = localeVersion;
	const engine = untrack(getAppEngine);
	registerHostLocaleSyncIfAvailable(engine, engine.locale);
	return engine.translateForPlugin(HOST_UI_PLUGIN_ID, key, params);
}
