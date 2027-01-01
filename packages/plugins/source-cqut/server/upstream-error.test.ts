import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { toUpstreamNetworkError } from '../src/online/upstream-error';
import { CasError } from '@cqut-openproject/cas-sdk';

afterEach(() => {
	vi.restoreAllMocks();
});

describe('toUpstreamNetworkError', () => {
	it('preserves a known transport cause and propagates a program error wrapped by CAS', () => {
		const networkError = Object.assign(new Error('socket closed'), { code: 'ECONNRESET' });
		expect(toUpstreamNetworkError(networkError, '获取课表')).toMatchObject({
			kind: 'Network',
			cause: networkError
		});
		const bug = new TypeError('Cannot read properties of undefined');
		expect(() =>
			toUpstreamNetworkError(
				new CasError('NETWORK_ERROR', 'request failed', { cause: bug }),
				'获取课表'
			)
		).toThrow(bug);
	});
	it('keeps a known transport wrapper cause but rejects undici option bugs', () => {
		const socket = Object.assign(new Error('socket closed'), { code: 'UND_ERR_SOCKET' });
		const terminated = new TypeError('terminated', { cause: socket });
		expect(toUpstreamNetworkError(terminated, '读取课表')).toMatchObject({
			kind: 'Network',
			cause: terminated
		});
		const invalid = new TypeError('fetch failed', { cause: new Error('invalid fetch option') });
		expect(() => toUpstreamNetworkError(invalid, '获取课表')).toThrow(invalid);
	});

	it.each<{ name: string; createError: () => unknown; aborted?: boolean }>([
		{
			name: 'DOMException TimeoutError',
			createError: () => new DOMException('The operation timed out', 'TimeoutError')
		},
		{
			name: 'DOMException AbortError',
			createError: () => new DOMException('The operation was aborted', 'AbortError')
		},
		{
			name: 'fetch TypeError with UND_ERR_CONNECT_TIMEOUT cause',
			createError: () =>
				new TypeError('fetch failed', {
					cause: Object.assign(new Error('Connect Timeout Error'), {
						code: 'UND_ERR_CONNECT_TIMEOUT'
					})
				})
		},
		{
			name: 'ETIMEDOUT error code',
			createError: () => Object.assign(new Error('connect ETIMEDOUT'), { code: 'ETIMEDOUT' })
		},
		{
			name: 'timeout with aborted parent signal',
			createError: () => new DOMException('The operation timed out', 'TimeoutError'),
			aborted: true
		},
		{
			name: 'fetch TypeError with ECONNREFUSED cause',
			createError: () =>
				new TypeError('fetch failed', {
					cause: Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' })
				})
		}
	])('classifies $name as Network error', ({ createError, aborted }) => {
		const controller = aborted ? new AbortController() : undefined;
		controller?.abort();
		const result = toUpstreamNetworkError(createError(), 'upstream-step', controller?.signal);
		expect(result.kind).toBe('Network');
	});

	it('does not log sensitive upstream error messages', () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
		toUpstreamNetworkError(
			Object.assign(new Error('request failed for ?ticket=ST-sensitive&password=secret'), {
				code: 'ECONNRESET'
			}),
			'建立课表系统会话'
		);

		const logText = consoleError.mock.calls.flat().join(' ');
		expect(logText).not.toContain('ST-sensitive');
		expect(logText).not.toContain('password=secret');
	});
});
