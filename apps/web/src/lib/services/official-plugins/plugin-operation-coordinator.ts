import type { Disposable } from '@chronos/core';
import { mergeAbortSignals } from '#lib/utils/abort-signal.ts';

interface PluginQueueEntry {
	controllers: Set<AbortController>;
	tail: Promise<void>;
	reconcile: boolean;
}

/** A queue per plugin. Invalidations during a write run once its entire queue is idle. */
export class PluginOperationCoordinator implements Disposable {
	private readonly chains = new Map<string, PluginQueueEntry>();
	private disposed = false;

	constructor(private readonly reconcile: () => void) {}

	deferIfBusy(pluginId: string): boolean {
		const entry = this.chains.get(pluginId);
		if (entry) entry.reconcile = true;
		return Boolean(entry);
	}

	get busy() {
		return this.chains.size > 0;
	}

	async waitForAllSettled(): Promise<void> {
		while (this.chains.size) {
			await Promise.all(Array.from(this.chains.values(), (entry) => entry.tail));
		}
	}

	async run<T>(
		pluginId: string,
		operation: (handle: { signal: AbortSignal }) => Promise<T>,
		options: { cancelExisting?: boolean; signal?: AbortSignal } = {}
	): Promise<T> {
		if (this.disposed || options.signal?.aborted) {
			throw new DOMException('Operation aborted', 'AbortError');
		}
		const entry = this.chains.get(pluginId) ?? {
			controllers: new Set<AbortController>(),
			tail: Promise.resolve(),
			reconcile: false
		};
		const prior = entry.tail;
		const controller = new AbortController();
		const merged = options.signal && mergeAbortSignals([controller.signal, options.signal]);
		const signal = merged?.signal ?? controller.signal;
		// Reserve the turn before abort handlers can synchronously queue another operation.
		let settle!: () => void;
		entry.tail = new Promise<void>((resolve) => {
			settle = resolve;
		});
		const canceled = options.cancelExisting ? [...entry.controllers] : [];
		entry.controllers.add(controller);
		this.chains.set(pluginId, entry);
		for (const previous of canceled) previous.abort();
		try {
			await prior;
			signal.throwIfAborted();
			return await operation({ signal });
		} finally {
			merged?.dispose();
			entry.controllers.delete(controller);
			settle();
			if (!entry.controllers.size) {
				this.chains.delete(pluginId);
				if (entry.reconcile && !this.disposed) this.reconcile();
			}
		}
	}

	dispose(): void {
		this.disposed = true;
		for (const entry of this.chains.values()) {
			for (const controller of entry.controllers) controller.abort();
		}
	}
}
