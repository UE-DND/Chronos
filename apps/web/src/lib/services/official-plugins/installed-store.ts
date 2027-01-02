import { storageNamespace } from '#lib/storage/storage-namespace.ts';
import type { Disposable, HostBuildIdentity } from '@chronos/core';
import type { InstalledOfficialPluginRecord } from './official-plugin-types';

export interface PreparedPluginUpdate {
	target: HostBuildIdentity;
	revision: number;
	records: InstalledOfficialPluginRecord[];
	token: string;
	/** null keeps a native task locked until reconciliation or adoption. */
	until: number | null;
}

export interface PluginInstallationState {
	records: InstalledOfficialPluginRecord[];
	removed: string[];
	/** Latest removal per plugin, so absent installations retain their revision. */
	removalRevisions?: Record<string, number>;
	seeded: boolean;
	revision: number;
	generation: string;
	prepared?: PreparedPluginUpdate;
}

export interface PluginInstallationRepository {
	read(options?: { reuseResources: boolean }): Promise<PluginInstallationState>;
	transaction(
		change: (state: PluginInstallationState) => void,
		options?: { deletePluginData?: readonly string[] }
	): Promise<PluginInstallationState>;
}

export function emptyInstallationState(): PluginInstallationState {
	return { records: [], removed: [], seeded: false, revision: 0, generation: '' };
}

function pluginRevision(state: PluginInstallationState, id: string): number {
	const record = state.records.find((entry) => entry.manifest.id === id);
	if (record) return record.revision ?? 0;
	return state.removalRevisions && Object.hasOwn(state.removalRevisions, id)
		? state.removalRevisions[id]
		: -1;
}

/** A preparation locks installation changes until it is adopted, cancelled, or expires. */
export function isPreparationActive(prepared: PreparedPluginUpdate, now = Date.now()): boolean {
	return prepared.until === null || prepared.until > now;
}

function hasValidRecordBody(record: InstalledOfficialPluginRecord | undefined): boolean {
	return Boolean(record?.manifest?.id) && !Object.hasOwn(record!, 'enabled');
}

export function parseInstallationState(value: unknown): PluginInstallationState {
	if (value == null) return emptyInstallationState();
	const state = value as PluginInstallationState;
	const validHeader =
		Array.isArray(state.records) &&
		Array.isArray(state.removed) &&
		typeof state.seeded === 'boolean' &&
		typeof state.generation === 'string' &&
		Number.isSafeInteger(state.revision) &&
		state.revision >= 0 &&
		state.removed.every((id) => typeof id === 'string') &&
		(state.removalRevisions === undefined ||
			(Boolean(state.removalRevisions) &&
				typeof state.removalRevisions === 'object' &&
				!Array.isArray(state.removalRevisions) &&
				!Object.values(state.removalRevisions).some(
					(rev) => !Number.isSafeInteger(rev) || rev <= 0 || rev > state.revision
				)));
	const validRecords =
		validHeader &&
		state.records.every(
			(record) =>
				hasValidRecordBody(record) &&
				(record.origin?.kind === 'user' ||
					(record.origin?.kind === 'profile' && typeof record.origin.profileId === 'string'))
		) &&
		new Set(state.records.map((r) => r.manifest.id)).size === state.records.length;
	const p = state.prepared;
	const validPrepared =
		!p ||
		(Array.isArray(p.records) &&
			p.records.every(hasValidRecordBody) &&
			Boolean(p.target?.buildId) &&
			Number.isSafeInteger(p.revision) &&
			typeof p.token === 'string' &&
			(Number.isFinite(p.until) || (p.until === null && p.target.target === 'mobile')));

	if (!validRecords || !validPrepared) {
		throw new Error('Invalid plugin installation state; reset development data manually');
	}
	return state;
}

type InstallationChange = 'committed' | 'reconcile';

export class OfficialPluginInstalledStore {
	private state = emptyInstallationState();
	private generation = '';
	private listeners = new Set<(change: InstallationChange) => void>();
	private channel?: BroadcastChannel;
	private loadingPromise?: Promise<InstalledOfficialPluginRecord[]>;
	private loaded = false;
	private writeSeq = 0;

	constructor(
		private readonly repository: PluginInstallationRepository,
		options?: { broadcast?: boolean }
	) {
		if (
			options?.broadcast !== false &&
			typeof window !== 'undefined' &&
			typeof BroadcastChannel !== 'undefined'
		) {
			this.channel = new BroadcastChannel(storageNamespace.key('plugin-installations'));
			this.channel.onmessage = () => this.invalidate();
		}
	}

	/** Announce invalidation synchronously so callers waiting for idle include the new read. */
	invalidate(): void {
		const pending = this.loadingPromise;
		this.writeSeq++;
		this.loadingPromise = undefined;
		this.loaded = false;
		this.notify('reconcile');
		// An existing caller must join the replacement read even during bootstrap.
		if (pending) void this.load().catch(console.error);
	}

	onChanged(listener: (change: InstallationChange) => void): Disposable {
		this.listeners.add(listener);
		return { dispose: () => this.listeners.delete(listener) };
	}

	private notify(change: InstallationChange = 'committed'): void {
		for (const listener of this.listeners) {
			try {
				listener(change);
			} catch (error) {
				console.error(error);
			}
		}
	}

	private broadcast(message: Record<string, string | number>): void {
		// Notifications happen after commit and must not turn a saved installation into a failure.
		try {
			this.channel?.postMessage(message);
		} catch (error) {
			console.error(error);
		}
	}

	async load(): Promise<InstalledOfficialPluginRecord[]> {
		if (this.loadingPromise) return this.loadingPromise;
		const seq = this.writeSeq;
		const pending: Promise<InstalledOfficialPluginRecord[]> = this.repository
			.read({ reuseResources: true })
			.then<InstalledOfficialPluginRecord[]>((state) => {
				if (this.writeSeq === seq) {
					// A revision check during activation can also discover an unrelated
					// installation, even if its broadcast has not arrived.
					const changed = this.loaded && this.state.revision !== state.revision;
					this.state = state;
					this.loaded = true;
					if (this.hostChanged || changed) this.notify('reconcile');
				}
				// Broadcast invalidation starts a newer read. Its callers must not
				// accept the old revision while that replacement is still pending.
				else if (this.loadingPromise && this.loadingPromise !== pending) return this.loadingPromise;
				return this.state.records;
			});
		this.loadingPromise = pending;
		try {
			return await pending;
		} finally {
			if (this.loadingPromise === pending) this.loadingPromise = undefined;
		}
	}
	getCache(): ReadonlyArray<InstalledOfficialPluginRecord> {
		return this.state.records;
	}
	find(id: string) {
		return this.state.records.find((record) => record.manifest.id === id);
	}
	getPluginRevision(id: string): number {
		return pluginRevision(this.state, id);
	}
	has(id: string) {
		return Boolean(this.find(id));
	}
	getRemoved(): readonly string[] {
		return this.state.removed;
	}
	get isSeeded() {
		return this.state.seeded;
	}
	get revision() {
		return this.state.revision;
	}
	get hostGeneration() {
		return this.state.generation;
	}
	get isFrozen() {
		return Boolean(this.state.prepared && isPreparationActive(this.state.prepared));
	}
	get hostChanged() {
		return Boolean(this.generation && this.state.generation !== this.generation);
	}
	get prepared() {
		return this.state.prepared;
	}

	async startHost(
		host: HostBuildIdentity,
		expectedGeneration?: string,
		options?: { reuseLoaded?: boolean }
	): Promise<void> {
		if (!options?.reuseLoaded || !this.loaded || this.loadingPromise) {
			await this.load();
		}
		const current = this.state;
		if (
			expectedGeneration !== undefined &&
			current.generation !== expectedGeneration &&
			current.generation !== host.buildId
		) {
			throw new Error('Host generation changed during initialization; reload');
		}
		const needsAdopt =
			current.prepared?.target.buildId === host.buildId &&
			current.prepared.revision === current.revision;
		if (!needsAdopt && current.generation === host.buildId) {
			this.generation = host.buildId;
			return;
		}
		this.loadingPromise = undefined;
		this.state = await this.repository.transaction((state) => {
			if (
				expectedGeneration !== undefined &&
				state.generation !== expectedGeneration &&
				state.generation !== host.buildId
			)
				throw new Error('Host generation changed during initialization; reload');
			if (
				state.prepared?.target.buildId === host.buildId &&
				state.prepared.revision === state.revision
			) {
				for (const record of state.prepared.records) {
					const index = state.records.findIndex((old) => old.manifest.id === record.manifest.id);
					if (index >= 0) state.records[index] = { ...record, revision: state.revision + 1 };
				}
				state.revision++;
				delete state.prepared;
			}
			if (state.generation !== host.buildId) {
				state.generation = host.buildId;
				delete state.prepared;
			}
		});
		this.writeSeq++;
		this.generation = host.buildId;
		this.broadcast({ generation: host.buildId });
	}

	private async mutate(
		change: (state: PluginInstallationState) => void,
		options?: { deletePluginData?: readonly string[] }
	): Promise<void> {
		const previousRevision = this.state.revision;
		this.loadingPromise = undefined;
		this.state = await this.repository.transaction((state) => {
			if (
				state.generation !== this.generation ||
				(state.prepared && isPreparationActive(state.prepared))
			)
				throw new Error('Application update in progress; reload before changing plugins');
			change(state);
			state.revision++;
			delete state.prepared;
		}, options);
		this.writeSeq++;
		this.broadcast({ revision: this.state.revision });
		// A skipped revision means the transaction also picked up a different writer's changes.
		this.notify(this.state.revision === previousRevision + 1 ? 'committed' : 'reconcile');
	}

	async markSeeded() {
		await this.mutate((state) => {
			state.seeded = true;
		});
	}

	async upsert(record: InstalledOfficialPluginRecord, expected?: number): Promise<void> {
		await this.mutate((state) => {
			const index = state.records.findIndex((old) => old.manifest.id === record.manifest.id);
			if (expected !== undefined && pluginRevision(state, record.manifest.id) !== expected)
				throw new Error('Plugin changed during download; retry');
			// State revisions do not reset when a plugin is uninstalled and reinstalled.
			const next = { ...record, revision: state.revision + 1 };
			if (index >= 0) state.records[index] = next;
			else state.records.push(next);
			state.removed = state.removed.filter((id) => id !== record.manifest.id);
			if (state.removalRevisions) delete state.removalRevisions[record.manifest.id];
		});
	}

	async remove(id: string, expectedRevision?: number) {
		await this.mutate(
			(state) => {
				if (expectedRevision !== undefined && pluginRevision(state, id) !== expectedRevision)
					throw new Error('Plugin changed during uninstall; retry');
				state.records = state.records.filter((entry) => entry.manifest.id !== id);
				state.removed = [...new Set([...state.removed, id])];
				state.removalRevisions = { ...state.removalRevisions, [id]: state.revision + 1 };
			},
			{ deletePluginData: [id] }
		);
	}

	async acceptHostVersion(id: string, hostVersion: string, expectedRevision: number) {
		await this.mutate((state) => {
			const record = state.records.find((entry) => entry.manifest.id === id);
			if (!record) throw new Error(`Plugin not installed: ${id}`);
			if (pluginRevision(state, id) !== expectedRevision)
				throw new Error('Plugin changed during compatibility confirmation; retry');
			record.acceptedHostVersion = hostVersion;
			record.revision = state.revision + 1;
		});
	}

	async prepare(update: PreparedPluginUpdate): Promise<void> {
		this.loadingPromise = undefined;
		this.state = await this.repository.transaction((state) => {
			if (state.generation !== this.generation || state.revision !== update.revision)
				throw new Error('Installed plugins changed; retry update');
			if (
				state.prepared &&
				isPreparationActive(state.prepared) &&
				state.prepared.token !== update.token
			)
				throw new Error('Update is already running in another window');
			state.prepared = update;
		});
		this.writeSeq++;
		this.broadcast({ transition: update.target.buildId });
		this.notify();
	}

	async cancelPreparation(token: string): Promise<PreparedPluginUpdate | undefined> {
		let cancelled: PreparedPluginUpdate | undefined;
		this.loadingPromise = undefined;
		this.state = await this.repository.transaction((state) => {
			if (state.prepared?.token === token) {
				cancelled = state.prepared;
				delete state.prepared;
			}
		});
		this.writeSeq++;
		this.broadcast({ cancelled: token });
		this.notify('reconcile');
		return cancelled;
	}

	clear() {
		this.writeSeq++;
		this.loadingPromise = undefined;
		this.loaded = false;
		this.state = emptyInstallationState();
		this.generation = '';
		this.notify();
	}

	dispose() {
		this.channel?.close();
		this.channel = undefined;
		this.listeners.clear();
	}
}
