import type { OfficialPluginService } from './official-plugin-service';
import type { ChronosEngine, Disposable, PluginManifest } from '@chronos/core';

export interface PluginHmrData {
	id: string;
	type?: 'theme' | 'tool' | 'source' | 'codec';
	rev?: string;
	costMs: string;
	manifest?: Record<string, unknown>;
	code: string | null;
	cssCode: string | null;
	colorsJson: string | null;
	iconThemeJson: string | null;
}

export interface PluginHmrErrorData {
	id: string;
	message: string;
	stack?: string;
}

type HmrSession = {
	service: OfficialPluginService;
	engine: ChronosEngine;
	controller: AbortController;
	sequences: Map<string, number>;
	applied: Map<string, Set<string>>;
};

let activeSession: HmrSession | undefined;
let listening = false;
// Chains outlive a session so a replacement session waits for aborted runtime rollback.
const chains = new Map<string, Promise<void>>();

export function resetPluginHmrForTesting(): void {
	activeSession?.controller.abort();
	activeSession = undefined;
	chains.clear();
}

function queueHmr(session: HmrSession, data: PluginHmrData, silent: boolean): Promise<void> {
	const previous = chains.get(data.id) ?? Promise.resolve();
	const next = previous
		.then(async () => {
			if (session.controller.signal.aborted || !session.service.getInstalled(data.id)) return;
			if (data.rev && session.applied.get(data.id)?.has(data.rev)) return;
			const applied = await handlePluginHmr(session.service, session.engine, data, {
				silent,
				signal: session.controller.signal
			});
			if (applied && data.rev) {
				const revisions = session.applied.get(data.id) ?? new Set<string>();
				revisions.add(data.rev);
				session.applied.set(data.id, revisions);
			}
		})
		.catch((error) => {
			if (!session.controller.signal.aborted) console.error('[Plugin HMR]', error);
		})
		.finally(() => {
			if (chains.get(data.id) === next) chains.delete(data.id);
		});
	chains.set(data.id, next);
	return next;
}

async function bootstrapHmr(session: HmrSession): Promise<void> {
	const sequences = new Map(session.sequences);
	try {
		const response = await fetch('/__chronos/dev-plugin-hmr.json', {
			signal: session.controller.signal
		});
		if (!response.ok) return;
		const payloads = (await response.json()) as PluginHmrData[];
		if (session.controller.signal.aborted) return;
		await Promise.all(
			payloads
				.filter((data) => (session.sequences.get(data.id) ?? 0) === (sequences.get(data.id) ?? 0))
				.map((data) => queueHmr(session, data, true))
		);
	} catch (error) {
		if (!session.controller.signal.aborted) {
			console.warn('[Plugin HMR] Failed to bootstrap dev plugin builds:', error);
		}
	}
}

export function enqueuePluginHmr(
	service: OfficialPluginService,
	engine: ChronosEngine,
	data: PluginHmrData
): Promise<void> {
	if (!activeSession || activeSession.service !== service || activeSession.engine !== engine) {
		return Promise.resolve();
	}
	activeSession.sequences.set(data.id, (activeSession.sequences.get(data.id) ?? 0) + 1);
	return queueHmr(activeSession, data, false);
}

export function setupPluginHmr(service: OfficialPluginService, engine: ChronosEngine): Disposable {
	activeSession?.controller.abort();
	const session: HmrSession = {
		service,
		engine,
		controller: new AbortController(),
		sequences: new Map(),
		applied: new Map()
	};
	activeSession = session;
	if (import.meta.hot && !listening) {
		listening = true;
		import.meta.hot.on('chronos:plugin-hmr', (data: PluginHmrData) => {
			if (activeSession) void enqueuePluginHmr(activeSession.service, activeSession.engine, data);
		});
		import.meta.hot.on('chronos:plugin-hmr-error', (data: PluginHmrErrorData) => {
			console.error(`[Plugin HMR] Build error in [${data.id}]:`, data.message);
			activeSession?.engine.notify(`[HMR] 插件 ${data.id} 编译失败: ${data.message}`, 'error');
		});
		import.meta.hot.dispose(() => {
			activeSession?.controller.abort();
			activeSession = undefined;
			listening = false;
		});
	}
	if (import.meta.env.DEV && typeof window !== 'undefined') void bootstrapHmr(session);
	return {
		dispose: () => {
			session.controller.abort();
			if (activeSession === session) activeSession = undefined;
		}
	};
}

export async function handlePluginHmr(
	service: OfficialPluginService,
	engine: ChronosEngine,
	data: PluginHmrData,
	options?: { silent?: boolean; signal?: AbortSignal }
): Promise<boolean> {
	const { id, costMs } = data;
	if (!service.getInstalled(id)) {
		if (!options?.silent) engine.notify(`[HMR] 插件 ${id} 已重编 (${costMs}ms，未安装)`, 'info');
		return false;
	}
	try {
		options?.signal?.throwIfAborted();
		const updated = await service.applyHotUpdate(data, { signal: options?.signal });
		if (options?.signal?.aborted) return false;
		if (updated.manifest.type === 'theme') {
			const manifest = updated.manifest as PluginManifest & { themeId?: string };
			const active = engine.state.activeThemeId;
			if (active && (active === id || manifest.themeId === active)) engine.setTheme(active);
		}
		if (!options?.silent) engine.notify(`[HMR] 插件 ${id} 已热重载 (${costMs}ms)`, 'info');
		return true;
	} catch (err) {
		if (options?.signal?.aborted) return false;
		const error = err instanceof Error ? err : new Error(String(err));
		console.error(`[Plugin HMR] 热重载 ${id} 失败:`, error);
		engine.notify(`[HMR] 热重载 ${id} 失败: ${error.message}`, 'error');
		return false;
	}
}
