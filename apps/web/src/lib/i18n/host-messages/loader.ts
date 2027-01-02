import type { AppLocale, ChronosEngine } from '@chronos/core';
import { getSyncHostLocaleMessages } from '#host-messages-sync';
import {
	CORE_SHELL_MESSAGE_KEYS,
	CORE_SHELL_PLUGIN_ID,
	HOST_UI_PLUGIN_ID,
	type HostMessageKey
} from './meta';

type HostLocaleMessages = Readonly<Record<HostMessageKey, string>>;

const localePromises = new Map<AppLocale, Promise<HostLocaleMessages>>();
const loadedLocalesByEngine = new WeakMap<ChronosEngine, Set<AppLocale>>();
const loadedListeners = new Set<(engine: ChronosEngine) => void>();

export function onHostLocaleMessagesLoaded(listener: (engine: ChronosEngine) => void): () => void {
	loadedListeners.add(listener);
	return () => loadedListeners.delete(listener);
}

export function loadHostLocaleMessages(locale: AppLocale): Promise<HostLocaleMessages> {
	const existing = localePromises.get(locale);
	if (existing) return existing;
	const pending = (
		locale === 'en'
			? import('./en.ts').then((mod) => mod.en)
			: import('./zh-cn.ts').then((mod) => mod.zhCn)
	).catch((error) => {
		localePromises.delete(locale);
		throw error;
	});
	localePromises.set(locale, pending);
	return pending;
}

export function preloadHostLocaleMessages(locale: AppLocale): void {
	void loadHostLocaleMessages(locale).catch(() => {});
}

function registerLocaleMessages(
	engine: ChronosEngine,
	locale: AppLocale,
	messages: HostLocaleMessages
): boolean {
	let registered = loadedLocalesByEngine.get(engine);
	if (registered?.has(locale)) return false;
	if (!registered) {
		registered = new Set();
		loadedLocalesByEngine.set(engine, registered);
	}
	registered.add(locale);

	const shellMessages = Object.fromEntries(
		CORE_SHELL_MESSAGE_KEYS.map((key) => [key, messages[key]])
	);
	engine.i18nCatalog.register(HOST_UI_PLUGIN_ID, { [locale]: messages });
	engine.i18nCatalog.register(CORE_SHELL_PLUGIN_ID, { [locale]: shellMessages });
	return true;
}

/** Registers host messages synchronously in Node/SSR/test environments; no-op in browser bundles. */
export function registerHostLocaleSyncIfAvailable(engine: ChronosEngine, locale: string): boolean {
	const normalized: AppLocale = locale.toLowerCase().startsWith('en') ? 'en' : 'zh-cn';
	const messages = getSyncHostLocaleMessages(normalized);
	if (!messages) return false;
	registerLocaleMessages(engine, normalized, messages);
	return true;
}

export async function ensureHostLocaleRegistered(
	engine: ChronosEngine,
	locale: AppLocale
): Promise<void> {
	if (loadedLocalesByEngine.get(engine)?.has(locale)) return;
	const syncMessages = getSyncHostLocaleMessages(locale);
	const messages = syncMessages ?? (await loadHostLocaleMessages(locale));
	const newlyRegistered = registerLocaleMessages(engine, locale, messages);
	if (!newlyRegistered) return;

	for (const listener of loadedListeners) listener(engine);
}
