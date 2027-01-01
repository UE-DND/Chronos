import { describe, expect, it, vi, beforeEach, afterEach } from 'vite-plus/test';
import { ChronosEngine } from '@chronos/core';
import { createMockEnv } from '@chronos/core/test-utils';

const { setParaglideLocale, getTextDirection } = vi.hoisted(() => ({
	setParaglideLocale: vi.fn(),
	getTextDirection: vi.fn(() => 'ltr' as const)
}));

vi.mock('#lib/paraglide/runtime.js', () => ({
	setLocale: setParaglideLocale,
	getTextDirection
}));

import {
	appLocaleToBcp47,
	applySessionAppLocale,
	detectSystemAppLocale,
	syncAppLocaleOnStartup,
	syncParaglideLocale
} from '#lib/i18n/locale-sync.ts';

describe('locale-sync', () => {
	let engine: ChronosEngine;
	const originalNavigator = globalThis.navigator;

	beforeEach(() => {
		setParaglideLocale.mockClear();
		engine = new ChronosEngine({ env: createMockEnv().env, initialLocale: 'zh-cn' });
	});

	afterEach(() => {
		Object.defineProperty(globalThis, 'navigator', {
			configurable: true,
			value: originalNavigator
		});
	});

	function mockNavigatorLanguages(languages: string[]) {
		Object.defineProperty(globalThis, 'navigator', {
			configurable: true,
			value: { languages, language: languages[0] }
		});
	}

	function mockBrowserNavigator(languages: string[]) {
		mockNavigatorLanguages(languages);
		if (typeof globalThis.window === 'undefined') {
			// @ts-expect-error test shim
			globalThis.window = {};
		}
	}

	it('syncParaglideLocale updates cookie without reload', () => {
		syncParaglideLocale('en');
		expect(setParaglideLocale).toHaveBeenCalledWith('en', { reload: false });
	});

	it('appLocaleToBcp47 maps locales to standard html lang tags', () => {
		expect(appLocaleToBcp47('zh-cn')).toBe('zh-CN');
		expect(appLocaleToBcp47('en')).toBe('en');
	});

	it('detectSystemAppLocale ignores stub navigator during SSR', () => {
		const originalWindow = globalThis.window;
		// @ts-expect-error test shim
		delete globalThis.window;
		mockNavigatorLanguages(['en-US']);
		expect(detectSystemAppLocale()).toBe('zh-cn');
		globalThis.window = originalWindow;
	});

	it('detectSystemAppLocale maps Chinese system tags to zh-cn', () => {
		mockBrowserNavigator(['zh-CN', 'en-US']);
		expect(detectSystemAppLocale()).toBe('zh-cn');
	});

	it('detectSystemAppLocale maps English system tags to en', () => {
		mockBrowserNavigator(['en-US', 'zh-CN']);
		expect(detectSystemAppLocale()).toBe('en');
	});

	it('detectSystemAppLocale falls back to zh-cn for unsupported tags', () => {
		mockBrowserNavigator(['fr-FR']);
		expect(detectSystemAppLocale()).toBe('zh-cn');
	});

	it('applySessionAppLocale updates engine without persisting preferences', async () => {
		const savePreferences = vi.spyOn(engine.env.storage, 'savePreferences');
		await applySessionAppLocale(engine, 'en');
		expect(engine.locale).toBe('en');
		expect(setParaglideLocale).toHaveBeenCalledWith('en', { reload: false });
		expect(savePreferences).not.toHaveBeenCalled();
	});

	it('commits only the latest language when two requests overlap', async () => {
		await Promise.all([
			applySessionAppLocale(engine, 'en'),
			applySessionAppLocale(engine, 'zh-cn')
		]);
		expect(engine.locale).toBe('zh-cn');
		expect(setParaglideLocale).not.toHaveBeenCalledWith('en', { reload: false });
	});
	it('syncAppLocaleOnStartup follows the system language', () => {
		mockBrowserNavigator(['en-GB']);
		syncAppLocaleOnStartup(engine);
		expect(engine.locale).toBe('en');
		expect(setParaglideLocale).toHaveBeenCalledWith('en', { reload: false });
	});
});
