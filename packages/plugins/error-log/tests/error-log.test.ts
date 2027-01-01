import { describe, it, expect, vi } from 'vite-plus/test';
import { ChronosEngine, createCapturedError } from '@chronos/core';
import { createMockEnv } from '@chronos/core/test-utils';
import { ERROR_LOG_PLUGIN_ID, ERROR_LOG_STORAGE_KEY } from '../src/constants';
import { appendRingBuffer, parseStoredEntries, truncateErrorLogEntry } from '../src/error-log';
import { createErrorLogPlugin } from '../src/index';
import { createErrorLogRuntime, getErrorLogRuntime } from '../src/runtime.svelte';

describe('error-log domain', () => {
	it('appendRingBuffer keeps newest entries within max size', () => {
		const entries = Array.from({ length: 100 }, (_, index) =>
			createCapturedError('console', { message: `entry-${index}`, id: `id-${index}`, ts: index })
		);
		const next = appendRingBuffer(entries, createCapturedError('console', { message: 'new' }), 100);
		expect(next).toHaveLength(100);
		expect(next[0]?.message).toBe('entry-1');
		expect(next.at(-1)?.message).toBe('new');
	});

	it('truncates long message and stack', () => {
		const entry = truncateErrorLogEntry(
			createCapturedError('error', {
				message: 'x'.repeat(3000),
				stack: 's'.repeat(9000)
			})
		);
		expect(entry.message.endsWith('…')).toBe(true);
		expect(entry.stack?.endsWith('…')).toBe(true);
	});

	it('parseStoredEntries ignores invalid payloads', () => {
		expect(parseStoredEntries(null)).toEqual([]);
		expect(parseStoredEntries([{ id: 'x' }])).toEqual([]);
		expect(
			parseStoredEntries([createCapturedError('error', { message: 'ok', id: '1', ts: 1 })])
		).toHaveLength(1);
	});
});

describe('error-log plugin', () => {
	it('owns runtime lookup by activation and subscribes only after acceptance', async () => {
		const first = createMockEnv();
		const one = new ChronosEngine({ env: first.env });
		const two = new ChronosEngine({ env: createMockEnv().env });
		const handle = await one.loadPlugin(createErrorLogPlugin(), { deferAcceptance: true });
		first.errorCapture.emitCaptured(createCapturedError('console', { message: 'candidate' }));
		expect(
			await first.env.storage.getPluginData(ERROR_LOG_PLUGIN_ID, ERROR_LOG_STORAGE_KEY)
		).toBeNull();
		handle.accept();
		await two.loadPlugin(createErrorLogPlugin());
		const firstContext = one.getPluginContext(ERROR_LOG_PLUGIN_ID);
		const secondContext = two.getPluginContext(ERROR_LOG_PLUGIN_ID);
		expect(getErrorLogRuntime(firstContext)).not.toBe(getErrorLogRuntime(secondContext));
		await one.unloadPlugin(ERROR_LOG_PLUGIN_ID);
		expect(() => getErrorLogRuntime(firstContext)).toThrow('not initialized');
		expect(getErrorLogRuntime(secondContext).entries).toEqual([]);
		one.dispose();
		two.dispose();
	});

	it('persists host-captured entries via runtime storage', async () => {
		const { env, errorCapture } = createMockEnv();
		const engine = new ChronosEngine({ env });
		await engine.init();

		const handle = await engine.loadPlugin(createErrorLogPlugin());
		const ctx = engine.getPluginContext(ERROR_LOG_PLUGIN_ID);

		errorCapture.emitCaptured(
			createCapturedError('console', { message: 'persisted', id: 'e1', ts: 1 })
		);

		await vi.waitFor(async () => {
			const stored = await ctx.storage.get<unknown>(ERROR_LOG_STORAGE_KEY);
			expect(parseStoredEntries(stored)).toHaveLength(1);
		});

		handle.dispose();
		engine.dispose();
	});

	it('serializes concurrent append persistence so newer entries are not dropped', async () => {
		const writes: unknown[] = [];
		let releaseFirstWrite!: () => void;
		const firstWriteGate = new Promise<void>((resolve) => {
			releaseFirstWrite = resolve;
		});

		const { env } = createMockEnv({
			storage: {
				setPluginData: vi.fn(async (_pluginId: string, _key: string, value: unknown) => {
					writes.push(value);
					if (writes.length === 1) {
						await firstWriteGate;
					}
				}) as import('@chronos/core').ChronosEnv['storage']['setPluginData']
			}
		});
		const engine = new ChronosEngine({ env });
		await engine.init();
		await engine.loadPlugin(createErrorLogPlugin());
		const ctx = engine.getPluginContext(ERROR_LOG_PLUGIN_ID);
		const runtime = createErrorLogRuntime(ctx);

		const first = runtime.append(
			createCapturedError('console', { message: 'first', id: 'e1', ts: 1 })
		);
		const second = runtime.append(
			createCapturedError('console', { message: 'second', id: 'e2', ts: 2 })
		);

		releaseFirstWrite();
		await Promise.all([first, second]);

		expect(writes).toHaveLength(2);
		expect(parseStoredEntries(writes.at(-1)).map((entry) => entry.message)).toEqual([
			'first',
			'second'
		]);

		engine.dispose();
	});
});
