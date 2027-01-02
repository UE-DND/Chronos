import { interpolateMessage, type ChronosEngine } from '@chronos/core';
import { getSyncHostLocaleMessages } from '#host-messages-sync';
import { HOST_UI_PLUGIN_ID, type HostMessageKey } from './host-messages/meta';
import { enStartup, zhCnStartup } from './host-messages/startup';
import {
	onHostLocaleMessagesLoaded,
	registerHostLocaleSyncIfAvailable
} from './host-messages/loader';
import { detectSystemAppLocale } from './locale-sync';

let localeVersion = $state(0);
let current = $state.raw<ChronosEngine>();

function startupMessages(locale: string) {
	return locale === 'en' ? enStartup : zhCnStartup;
}

/** The bootstrap session owns both subscriptions. Translating never starts a session. */
export function bindHostI18n(engine: ChronosEngine): () => void {
	const locale = engine.locale;
	if (!registerHostLocaleSyncIfAvailable(engine, locale)) {
		engine.i18nCatalog.register(HOST_UI_PLUGIN_ID, {
			[locale]: startupMessages(locale)
		});
	}
	current = engine;
	const subscription = engine.events.on('i18n:localeChanged', () => {
		registerHostLocaleSyncIfAvailable(engine, engine.locale);
		localeVersion++;
	});
	const unsubscribe = onHostLocaleMessagesLoaded((source) => {
		if (source === engine) localeVersion++;
	});
	return () => {
		subscription.dispose();
		unsubscribe();
		if (current === engine) current = undefined;
	};
}

export function hostT(key: HostMessageKey, params?: Record<string, unknown>): string {
	const _localeVersion = localeVersion;
	if (current) return current.translateForPlugin(HOST_UI_PLUGIN_ID, key, params);
	const locale = detectSystemAppLocale();
	const messages: Partial<Record<HostMessageKey, string>> =
		getSyncHostLocaleMessages(locale) ?? startupMessages(locale);
	return interpolateMessage(messages[key] ?? key, params);
}
