import { describe, expect, it, vi, beforeEach, afterEach } from 'vite-plus/test';
import { bindHostI18n, hostT } from '#lib/i18n/host-i18n.svelte.ts';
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

import { applySessionAppLocale, detectSystemAppLocale } from '#lib/i18n/locale-sync.ts';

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

	it('keeps the new locale after a previous host finishes shutting down', async () => {
		const release = bindHostI18n(engine);
		const next = new ChronosEngine({ env: createMockEnv().env, initialLocale: 'en' });
		const releaseNext = bindHostI18n(next);
		try {
			release();
			await applySessionAppLocale(engine, 'zh-cn');
			expect(hostT('startup.restart')).toBe('Restart');
			await applySessionAppLocale(next, 'zh-cn');
			expect(hostT('startup.restart')).toBe('重新启动');
		} finally {
			releaseNext();
			next.dispose();
			engine.dispose();
		}
	});

	it('detectSystemAppLocale ignores stub navigator during SSR', () => {
		const originalWindow = globalThis.window;
		// @ts-expect-error test shim
		delete globalThis.window;
		mockNavigatorLanguages(['en-US']);
		expect(detectSystemAppLocale()).toBe('zh-cn');
		globalThis.window = originalWindow;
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
});
