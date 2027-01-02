import type { ChronosEngine, ChronosProfile } from '@chronos/core';
import { isAbortError } from './abort-utils';
import type { OfficialPluginInstalledStore } from './installed-store';
import { isOfficialCatalogManifestUrl } from './market-config';
import type { InstalledOfficialPluginRecord } from './official-plugin-types';
import { PluginOperationCoordinator } from './plugin-operation-coordinator';
import type { OfficialPluginRuntimeActivator } from './runtime-activator';

interface UpdateStatus {
	status: 'pending' | 'downloading' | 'failed' | 'ready' | 'confirmation-required';
	error?: string;
}

interface ActivationTurn {
	previous: Promise<void>;
	finish(): void;
	refresh(): Promise<unknown>;
	styles?: DocumentFragment;
}

/** Reconcile committed installations with accepted engine instances, one host session at a time. */
export class PluginRuntimeReconciler {
	readonly operations = new PluginOperationCoordinator(() => this.request());
	readonly failures = new Map<string, string>();
	readonly updates = new Map<string, UpdateStatus>();
	defaultTheme?: ChronosProfile['defaultTheme'];
	private started = false;
	private requested = false;
	private reconciling?: Promise<void>;
	private readFailure?: Error;

	constructor(
		private readonly engine: ChronosEngine,
		private readonly store: OfficialPluginInstalledStore,
		private readonly activator: OfficialPluginRuntimeActivator,
		private readonly hostVersion: string,
		private readonly signal: AbortSignal,
		private readonly notify: () => void
	) {}

	validateTheme(id: string): void {
		if (this.defaultTheme?.pluginId === id) this.engine.validateDefaultTheme(this.defaultTheme);
	}

	async withReplacement<T>(id: string, replace: () => Promise<T>): Promise<T> {
		const required = this.defaultTheme;
		if (required?.pluginId !== id) return replace();
		try {
			return await this.engine.withPluginReplacement(id, replace);
		} finally {
			if (!this.signal.aborted && this.engine.themes.isSelectable(required.themeId))
				this.engine.configureDefaultTheme(required);
		}
	}

	isCompatible(record: InstalledOfficialPluginRecord): boolean {
		return isOfficialCatalogManifestUrl(record.manifestUrl, record.manifest.id)
			? record.manifest.version === this.hostVersion
			: record.acceptedHostVersion === this.hostVersion;
	}

	markReady(id: string): void {
		this.failures.delete(id);
		this.updates.set(id, { status: 'ready' });
	}

	markFailure(id: string, error: unknown): void {
		const message = String(error);
		this.failures.set(id, message);
		this.updates.set(id, { status: 'failed', error: message });
	}

	forget(id: string): void {
		this.failures.delete(id);
		this.updates.delete(id);
	}

	start(): void {
		this.started = true;
		if (this.requested) this.request();
	}

	request(): void {
		if (this.signal.aborted) return;
		this.requested = true;
		// While startup owns registration order, retain invalidations for its final pass.
		if (!this.started || this.reconciling) return;
		this.reconciling = Promise.resolve()
			.then(async () => {
				while (this.requested && !this.signal.aborted) {
					this.requested = false;
					try {
						await this.reconcile();
						this.readFailure = undefined;
						this.notify();
					} catch (error) {
						if (this.signal.aborted) return;
						this.readFailure = new Error(`Plugin reconciliation failed: ${String(error)}`, {
							cause: error
						});
						console.error('[plugin-reconcile]', this.readFailure);
					}
				}
			})
			.finally(() => {
				this.reconciling = undefined;
				if (this.requested) this.request();
			});
	}

	get busy(): boolean {
		return this.operations.busy || Boolean(this.reconciling);
	}

	async waitForIdle(): Promise<void> {
		while (this.busy) {
			await this.operations.waitForAllSettled();
			await this.reconciling;
		}
	}

	assertHealthy(): void {
		this.signal.throwIfAborted();
		if (this.readFailure) throw this.readFailure;
		const failed = new Set<string>();
		for (const record of this.store.getCache()) {
			const id = record.manifest.id;
			if (
				this.failures.has(id) ||
				(this.isCompatible(record) && !this.activator.isActive(id, record.revision ?? 0))
			)
				failed.add(id);
		}
		for (const id of this.activator.registeredIds) {
			const record = this.store.find(id);
			if (!record || !this.isCompatible(record)) failed.add(id);
		}
		if (failed.size) throw new Error(`Plugin restoration failed: ${[...failed].join(', ')}`);
	}

	private async reconcile(): Promise<void> {
		await this.store.load();
		this.signal.throwIfAborted();
		if (this.store.hostChanged) throw new Error('Host version changed; reload the application');
		for (const id of this.activator.registeredIds) {
			if (this.operations.deferIfBusy(id)) continue;
			// The protected provider is replaced inside a single theme transaction by restore().
			if (id === this.defaultTheme?.pluginId) continue;
			const record = this.store.find(id);
			if (record && this.isCompatible(record) && this.activator.isActive(id, record.revision ?? 0))
				continue;
			await this.operations.run(id, () => this.activator.deactivate(id, { revertThemes: false }));
		}
		for (const id of this.updates.keys()) {
			if (!this.store.has(id) && !this.operations.deferIfBusy(id)) this.forget(id);
		}
		if (!this.store.isFrozen) await this.restore();
	}

	private retained(record: InstalledOfficialPluginRecord) {
		const current = this.store.find(record.manifest.id);
		if (
			current &&
			!this.store.hostChanged &&
			current.revision === record.revision &&
			this.isCompatible(current)
		)
			return current;
	}

	/** Called under the plugin's existing operation, including after failed writes. */
	async restorePrevious(record: InstalledOfficialPluginRecord): Promise<void> {
		if (this.signal.aborted) return;
		await this.store.load();
		const current = this.retained(record);
		if (this.signal.aborted || !current) {
			this.request();
			return;
		}
		await this.activator.activate(current, { deferAcceptance: true, signal: this.signal });
		await this.acceptRetained(current);
	}

	private async acceptRetained(
		record: InstalledOfficialPluginRecord,
		turn?: ActivationTurn,
		signal?: AbortSignal
	): Promise<boolean> {
		const id = record.manifest.id;
		try {
			if (turn) {
				turn.finish();
				await turn.refresh();
			} else await this.store.load();
			this.signal.throwIfAborted();
			signal?.throwIfAborted();
			const current = this.retained(record);
			if (current) {
				this.validateTheme(id);
				this.activator.accept(current);
				this.markReady(id);
				return true;
			}
		} catch (error) {
			try {
				await this.activator.deactivate(id, { revertThemes: false });
			} catch (cleanupError) {
				throw new AggregateError(
					[error, cleanupError],
					'Could not verify or release restored plugin'
				);
			}
			throw error;
		}
		await this.activator.deactivate(id, { revertThemes: false });
		this.request();
		return false;
	}

	async activateCached(
		record: InstalledOfficialPluginRecord,
		turn?: ActivationTurn
	): Promise<boolean> {
		const id = record.manifest.id;
		return this.operations.run(id, async ({ signal }) => {
			if (!this.retained(record)) {
				this.request();
				return false;
			}
			if (this.activator.isActive(id, record.revision ?? 0)) return true;
			return this.withReplacement(id, async () => {
				await this.activator.activate(record, {
					deferAcceptance: true,
					beforeRegister: turn?.previous,
					styles: turn?.styles,
					signal
				});
				return this.acceptRetained(record, turn, signal);
			});
		});
	}

	async restore(include?: (id: string) => boolean): Promise<void> {
		const eligible: InstalledOfficialPluginRecord[] = [];
		for (const record of this.store.getCache()) {
			this.signal.throwIfAborted();
			const id = record.manifest.id;
			if ((include && !include(id)) || this.operations.deferIfBusy(id)) continue;
			if (!this.isCompatible(record)) {
				this.failures.delete(id);
				this.updates.set(id, {
					status: isOfficialCatalogManifestUrl(record.manifestUrl, id)
						? 'pending'
						: 'confirmation-required'
				});
			} else if (!this.activator.isActive(id, record.revision ?? 0)) eligible.push(record);
		}
		if (!eligible.length) return;
		// Verify concurrently, register in installation order, then share a single revision read.
		let previous = Promise.resolve();
		const styles =
			typeof document !== 'undefined' && eligible.length > 1
				? document.createDocumentFragment()
				: undefined;
		let refreshed: Promise<unknown> | undefined;
		const refresh = () => (refreshed ??= previous.then(() => this.store.load()));
		await Promise.all(
			eligible.map(async (record) => {
				let finish!: () => void;
				const done = new Promise<void>((resolve) => {
					finish = resolve;
				});
				const turn = { previous, finish, refresh, styles };
				previous = Promise.all([previous, done]).then(() => {});
				try {
					await this.activateCached(record, turn);
				} catch (error) {
					if (this.signal.aborted || isAbortError(error)) return;
					this.markFailure(record.manifest.id, error);
					console.error(`Failed to load plugin ${record.manifest.id}:`, error);
				} finally {
					// A failed or skipped item cannot hold up the rest of the batch.
					finish();
				}
			})
		);
		this.signal.throwIfAborted();
		if (styles?.childNodes.length) document.head.appendChild(styles);
	}
}
