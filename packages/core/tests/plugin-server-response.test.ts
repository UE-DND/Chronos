import { describe, expect, it } from 'vite-plus/test';
import { parsePluginServerResponse } from '../src/types/plugin-server';

describe('PluginServerResponse', () => {
	it('parsePluginServerResponse accepts success body', () => {
		const parsed = parsePluginServerResponse<{ foo: string }>({
			ok: true,
			payload: { foo: 'bar' }
		});
		expect(parsed).toEqual({ ok: true, payload: { foo: 'bar' } });
	});

	it('parsePluginServerResponse accepts error body', () => {
		const parsed = parsePluginServerResponse({
			ok: false,
			error: { kind: 'Auth', message: 'denied' }
		});
		expect(parsed).toEqual({ ok: false, error: { kind: 'Auth', message: 'denied' } });
	});

	it('parsePluginServerResponse rejects malformed body', () => {
		const parsed = parsePluginServerResponse(null);
		expect(parsed.ok).toBe(false);
		if (!parsed.ok) {
			expect(parsed.error.kind).toBe('DataFormat');
		}
	});
});
