import type { Disposable, PluginManifest } from '@chronos/core';
import { isAbortError } from './abort-utils';

export type PluginInstallStage =
	| 'queued'
	| 'downloading'
	| 'verifying'
	| 'installing'
	| 'completed'
	| 'failed'
	| 'canceled';

export type InstallQueueChangeKind = 'progress' | 'state';

interface InstallProgress {
	stage: PluginInstallStage;
	percent: number;
	message?: string;
}

export interface PluginInstallTask {
	readonly pluginId: string;
	readonly manifest: PluginManifest;
	readonly manifestUrl?: string;
	readonly expectedInstalledRevision?: number;
	readonly status: PluginInstallStage;
	readonly progress: Readonly<InstallProgress>;
	readonly error?: string;
	readonly enqueuedAt: number;
	readonly startedAt?: number;
	readonly completedAt?: number;
}

export interface PluginInstallOptions {
	signal?: AbortSignal;
	expectedInstalledRevision?: number;
	onProgress?: (progress: InstallProgress) => void;
}

export type PluginInstallRunner = (
	manifest: PluginManifest,
	manifestUrl?: string,
	options?: PluginInstallOptions
) => Promise<boolean | void>;

export interface OfficialPluginInstallQueueDeps {
	runner: PluginInstallRunner;
	/** Captures the last installation/removal revision; -1 means no recorded change. */
	getInstalledRevision?: (pluginId: string) => number;
	onTaskFailed?: (task: PluginInstallTask) => void;
	onTaskCompleted?: (task: PluginInstallTask) => void;
	onTaskCanceled?: (task: PluginInstallTask) => void;
}

interface ActiveInstall {
	pluginId: string;
	controller: AbortController;
	attempt: symbol;
}

const IN_FLIGHT_STAGES = new Set<PluginInstallStage>([
	'queued',
	'downloading',
	'verifying',
	'installing'
]);

function isInFlight(status: PluginInstallStage): boolean {
	return IN_FLIGHT_STAGES.has(status);
}

function transition(
	task: PluginInstallTask,
	status: PluginInstallStage,
	extra?: Partial<PluginInstallTask> & { percent?: number; message?: string }
): PluginInstallTask {
	const percent = extra?.percent ?? (status === 'completed' ? 100 : 0);
	return {
		...task,
		...extra,
		status,
		progress: {
			stage: status,
			percent: Math.min(100, Math.max(0, percent)),
			...(extra?.message !== undefined ? { message: extra.message } : {})
		}
	};
}

/**
 * OfficialPluginInstallQueue manages sequential (FIFO, concurrency = 1)
 * plugin installations with progress tracking, stage transitions, cancellation,
 * and error isolation.
 */
export class OfficialPluginInstallQueue implements Disposable {
	private readonly tasks = new Map<string, PluginInstallTask>();
	private readonly attempts = new Map<string, symbol>();
	private readonly listeners = new Set<(change: { kind: InstallQueueChangeKind }) => void>();
	private active?: ActiveInstall;
	private disposed = false;

	constructor(private readonly deps: OfficialPluginInstallQueueDeps) {}

	private scheduleTask(
		manifest: PluginManifest,
		manifestUrl?: string,
		existing?: PluginInstallTask
	) {
		this.tasks.set(manifest.id, {
			...(existing ?? {
				pluginId: manifest.id,
				manifest,
				status: 'queued',
				progress: { stage: 'queued', percent: 0 },
				enqueuedAt: 0
			}),
			manifest,
			manifestUrl: manifestUrl ?? existing?.manifestUrl,
			expectedInstalledRevision: this.deps.getInstalledRevision?.(manifest.id),
			status: 'queued',
			progress: { stage: 'queued', percent: 0 },
			error: undefined,
			enqueuedAt: Date.now(),
			startedAt: undefined,
			completedAt: undefined
		});
		this.attempts.set(manifest.id, Symbol());
		this.notify('state');
		void this.processNext();
	}

	enqueue(manifest: PluginManifest, manifestUrl?: string): void {
		if (this.disposed) return;
		const existing = this.tasks.get(manifest.id);
		if (existing && isInFlight(existing.status)) return;
		this.scheduleTask(manifest, manifestUrl, existing);
	}

	cancel(pluginId: string): void {
		const task = this.tasks.get(pluginId);
		if (!task) return;
		if (task.status === 'queued') {
			this.finishTask(pluginId, transition(task, 'canceled'), this.deps.onTaskCanceled);
			return;
		}
		if (isInFlight(task.status)) {
			if (this.active?.pluginId === pluginId) this.active.controller.abort();
			this.tasks.set(pluginId, transition(task, 'canceled'));
			this.notify('state');
		}
	}

	retry(pluginId: string): void {
		const task = this.tasks.get(pluginId);
		if (!task || (task.status !== 'failed' && task.status !== 'canceled')) return;
		this.scheduleTask(task.manifest, task.manifestUrl, task);
	}

	cancelAll(): void {
		let changed = false;
		for (const [id, task] of this.tasks) {
			if (task.status === 'queued') {
				const canceled = transition(task, 'canceled');
				this.tasks.set(id, canceled);
				this.deps.onTaskCanceled?.(canceled);
				this.tasks.delete(id);
				this.attempts.delete(id);
				changed = true;
			}
		}
		this.active?.controller.abort();
		if (this.active?.pluginId) {
			const activeTask = this.tasks.get(this.active.pluginId);
			if (activeTask && activeTask.status !== 'canceled') {
				this.tasks.set(this.active.pluginId, transition(activeTask, 'canceled'));
				changed = true;
			}
		}
		if (changed) this.notify('state');
	}

	clearFinished(pluginId?: string): void {
		const ids = pluginId ? [pluginId] : [...this.tasks.keys()];
		let changed = false;
		for (const id of ids) {
			const task = this.tasks.get(id);
			if (task && (task.status === 'completed' || task.status === 'canceled')) {
				this.tasks.delete(id);
				this.attempts.delete(id);
				changed = true;
			}
		}
		if (changed) this.notify('state');
	}

	getTask(pluginId: string): PluginInstallTask | undefined {
		return this.tasks.get(pluginId);
	}
	getTasks(): ReadonlyArray<PluginInstallTask> {
		return [...this.tasks.values()];
	}
	getActiveTask(): PluginInstallTask | undefined {
		if (!this.active || this.attempts.get(this.active.pluginId) !== this.active.attempt)
			return undefined;
		return this.tasks.get(this.active.pluginId);
	}
	getQueuedTasks(): ReadonlyArray<PluginInstallTask> {
		return [...this.tasks.values()].filter((t) => t.status === 'queued');
	}
	isBusy(pluginId: string): boolean {
		const task = this.tasks.get(pluginId);
		return task ? isInFlight(task.status) : false;
	}

	onChanged(listener: (change: { kind: InstallQueueChangeKind }) => void): Disposable {
		this.listeners.add(listener);
		return { dispose: () => this.listeners.delete(listener) };
	}

	private notify(kind: InstallQueueChangeKind): void {
		for (const listener of this.listeners) {
			try {
				listener({ kind });
			} catch (err) {
				console.error('[OfficialPluginInstallQueue] Error in change listener:', err);
			}
		}
	}

	private finishTask(
		pluginId: string,
		next: PluginInstallTask,
		callback?: (task: PluginInstallTask) => void
	): void {
		this.tasks.set(pluginId, next);
		this.notify('state');
		callback?.(next);
		if (next.status !== 'failed') this.clearFinished(pluginId);
	}

	private async processNext(): Promise<void> {
		if (this.disposed || this.active) return;
		let nextTask: PluginInstallTask | undefined;
		for (const task of this.tasks.values()) {
			if (task.status === 'queued' && (!nextTask || task.enqueuedAt < nextTask.enqueuedAt)) {
				nextTask = task;
			}
		}
		if (!nextTask) return;

		const controller = new AbortController();
		const activeId = nextTask.pluginId;
		const attempt = this.attempts.get(activeId)!;
		this.active = { pluginId: activeId, controller, attempt };
		this.tasks.set(activeId, transition(nextTask, 'downloading', { startedAt: Date.now() }));
		this.notify('state');

		try {
			const installed = await this.deps.runner(nextTask.manifest, nextTask.manifestUrl, {
				signal: controller.signal,
				expectedInstalledRevision: nextTask.expectedInstalledRevision,
				onProgress: (prog) => {
					if (this.attempts.get(activeId) !== attempt) return;
					const current = this.tasks.get(activeId);
					if (!current || current.status === 'canceled' || controller.signal.aborted) return;
					this.tasks.set(activeId, transition(current, prog.stage, prog));
					this.notify('progress');
				}
			});
			const current = this.tasks.get(activeId);
			if (
				this.attempts.get(activeId) === attempt &&
				current &&
				current.status !== 'canceled' &&
				!controller.signal.aborted
			) {
				if (installed === false) {
					this.finishTask(activeId, transition(current, 'canceled'), this.deps.onTaskCanceled);
				} else {
					this.finishTask(
						activeId,
						transition(current, 'completed', { completedAt: Date.now() }),
						this.deps.onTaskCompleted
					);
				}
			}
		} catch (err: unknown) {
			if (this.attempts.get(activeId) !== attempt) return;
			const current = this.tasks.get(activeId)!;
			if (controller.signal.aborted || current.status === 'canceled' || isAbortError(err)) {
				this.finishTask(activeId, transition(current, 'canceled'), this.deps.onTaskCanceled);
			} else {
				const message = err instanceof Error ? err.message : String(err);
				this.finishTask(
					activeId,
					transition(current, 'failed', { error: message, message }),
					this.deps.onTaskFailed
				);
			}
		} finally {
			this.active = undefined;
			void this.processNext();
		}
	}

	dispose(): void {
		this.disposed = true;
		this.cancelAll();
		this.listeners.clear();
	}
}
