import { describe, expect, it, vi } from 'vite-plus/test';
import { ChronosEngine } from '@chronos/core';
import { createMockEnv } from '@chronos/core/test-utils';
import { HOST_MESSAGES, HOST_UI_PLUGIN_ID } from '#lib/i18n/host-messages.ts';

const engine = new ChronosEngine({
	env: createMockEnv().env,
	initialLocale: 'en',
	presetI18nCatalogs: [{ pluginId: HOST_UI_PLUGIN_ID, messages: HOST_MESSAGES }]
});

vi.mock('#lib/services/app-engine.ts', () => ({
	getAppEngine: () => engine
}));

import { configureHostI18n, hostT } from '#lib/i18n/host-i18n.svelte.ts';

configureHostI18n({
	onLocaleChanged: (handler) => engine.events.on('i18n:localeChanged', handler)
});

describe('host-i18n', () => {
	it('resolves locale-specific catalog entries', () => {
		engine.setLocale('en');
		expect(hostT('common.cancel')).toBe('Cancel');

		engine.setLocale('zh-cn');
		expect(hostT('common.cancel')).toBe('取消');
		expect(hostT('course.editor.delete.desc', { name: '数据库原理及应用' })).toBe(
			'将删除所有周此时段的“数据库原理及应用”。'
		);
	});
});
