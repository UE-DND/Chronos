import { describe, expect, it } from 'vite-plus/test';
import { pluginText } from '../src/i18n/plugin-text';

const SAMPLE_MESSAGES = {
	'zh-cn': {
		'hello.name': '你好 {name}'
	},
	en: {
		'hello.name': 'Hello {name}'
	}
};

describe('pluginText', () => {
	it('interpolates params on catalog fallback when controller is absent', () => {
		expect(pluginText(undefined, 'demo', SAMPLE_MESSAGES, 'hello.name', { name: 'Chronos' })).toBe(
			'你好 Chronos'
		);
	});

	it('falls back to English and raw key when zh-cn entry is missing', () => {
		const partialCatalog = {
			'zh-cn': {},
			en: {
				'hello.name': 'Hello {name}'
			}
		};
		expect(
			pluginText(
				undefined,
				'demo',
				partialCatalog as unknown as typeof SAMPLE_MESSAGES,
				'hello.name',
				{ name: 'Chronos' }
			)
		).toBe('Hello Chronos');
		expect(
			pluginText(
				undefined,
				'demo',
				{ 'zh-cn': {}, en: {} } as unknown as typeof SAMPLE_MESSAGES,
				'hello.name',
				{ name: 'Chronos' }
			)
		).toBe('hello.name');
	});
});
