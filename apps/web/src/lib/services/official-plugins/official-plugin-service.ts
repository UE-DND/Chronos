import { dev } from '$app/env';
import { appStartup } from '#lib/boot/startup.svelte.ts';
import { ImageRepository } from '#lib/storage/image-repository.ts';
import { assertValidManifestInstallUrl, resolveManifestForDownload } from './manifest-url';
import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
import {
	ensurePublicSuffixRulesLoaded,
	PLUGIN_CONFIG_STORAGE_KEY,
	validateProfile,
	type ChronosEngine,
	type ChronosProfile,
	type Disposable,
	type HostBuildIdentity,
	type PluginManifest
} from '@chronos/core';
import { db, type ChronosDB } from '#lib/storage/db.ts';
import { createPluginInstallationRepository } from '#lib/storage/plugin-installation-repository.ts';
import { APP_VERSION, HOST_BUILD } from '#lib/config/app-meta.ts';
import { isAbortError } from './abort-utils';
import { mergeAbortSignals } from '#lib/utils/abort-signal.ts';
import { PluginOperationCoordinator } from './plugin-operation-coordinator';
import { OfficialPluginAssetPipeline } from './asset-pipeline';
import { OfficialPluginCatalogClient } from './catalog-client';
import { OfficialPluginInstalledStore } from './installed-store';
import { PLUGIN_ASSET_SPECS, type InstalledOfficialPluginRecord } from './official-plugin-types';
import { OfficialPluginRuntimeActivator } from './runtime-activator';
import { validatePluginManifest } from './plugin-bundle';
import { OfficialPluginInstallQueue, type PluginInstallStage } from './install-queue';
import { syncInstalledPluginsWithHost } from './sync-installed-plugins';
import {
	RESERVED_OFFICIAL_PLUGIN_IDS,
	BUNDLED_CATALOG_URL,
	officialCatalogUrl,
	isOfficialCatalogManifestUrl,
	assertOfficialManifestVersion
} from './market-config';
import {
	HostUpdateTransactionService,
	type HostPluginPreparation
} from './host-update-transaction-service';

export type { HostPluginPreparation, InstalledOfficialPluginRecord, PluginInstallStage };
export { OfficialPluginInstallQueue };

// The clock plugin can restore a frozen date, changing the first displayed week.
const BACKGROUND_PLUGINS = new Set(['codec-share', 'tool-qrcode', 'source-cqut', 'tool-error-log']);

class PluginReplacementRollbackError extends AggregateError {
	constructor(pluginId: string, cause: unknown, rollbackError: unknown) {
		super(
			[cause, rollbackError],
			`Failed to replace plugin ${pluginId} and rollback previous runtime`
		);
	}
}

export interface OfficialPluginServiceDeps {
	catalogClient: OfficialPluginCatalogClient;
	assetPipeline: OfficialPluginAssetPipeline;
	installedStore: OfficialPluginInstalledStore;
	runtimeActivator: OfficialPluginRuntimeActivator;
	installQueue?: OfficialPluginInstallQueue;
	hostVersion?: string;
	hostBuild?: HostBuildIdentity;
}

function createOfficialPluginServiceDeps(
	engine: ChronosEngine,
	database: ChronosDB = db
): OfficialPluginServiceDeps {
	const installedStore = new OfficialPluginInstalledStore(
		createPluginInstallationRepository(database)
	);
	return {
		hostBuild: HOST_BUILD,
		catalogClient: new OfficialPluginCatalogClient(engine),
		assetPipeline: new OfficialPluginAssetPipeline(engine),
		installedStore,
		runtimeActivator: new OfficialPluginRuntimeActivator(
			engine,
			(pluginId) => installedStore.find(pluginId),
			new ImageRepository(database)
		)
	};
}

export function createOfficialPluginService(engine: ChronosEngine, database?: ChronosDB) {
	return new OfficialPluginService(engine, createOfficialPluginServiceDeps(engine, database));
}

export class OfficialPluginService implements Disposable {
	private profile?: ChronosProfile;
	private failures = new Map<string, string>();
	private initialized = false;
	private initPromise?: Promise<void>;
	private lifecycle = new AbortController();
	private operations = new PluginOperationCoordinator();
	private syncPromise?: Promise<void>;
	private factoryResetting = false;
	private skipNextHostSync = false;
	private readonly hostUpdates: HostUpdateTransactionService;
	private updateStatuses = new Map<
		string,
		{
			status: 'pending' | 'downloading' | 'failed' | 'ready' | 'confirmation-required';
			error?: string;
		}
	>();
	private storeSubscription?: Disposable;
	private reconciling?: Promise<void>;
	private reconcileRequested = false;
	private readonly deferredReconciles = new Map<string, Promise<void>>();
	private activeVersions = new Map<string, number | undefined>();
	private disposed = false;
	private readonly catalogClient: OfficialPluginCatalogClient;
	private readonly assetPipeline: OfficialPluginAssetPipeline;
	private readonly installedStore: OfficialPluginInstalledStore;
	private readonly runtimeActivator: OfficialPluginRuntimeActivator;
	private readonly hostVersion: string;
	private hmrDisposable?: Disposable;
	readonly installQueue: OfficialPluginInstallQueue;

	constructor(
		private readonly engine: ChronosEngine,
		deps?: OfficialPluginServiceDeps
	) {
		const resolved = deps ?? createOfficialPluginServiceDeps(engine);
		this.catalogClient = resolved.catalogClient;
		this.assetPipeline = resolved.assetPipeline;
		this.installedStore = resolved.installedStore;
		this.runtimeActivator = resolved.runtimeActivator;
		this.hostVersion = resolved.hostVersion ?? APP_VERSION;
		this.hostUpdates = new HostUpdateTransactionService(resolved.hostBuild, {
			installedStore: this.installedStore,
			catalogClient: this.catalogClient,
			assetPipeline: this.assetPipeline,
			waitForPluginChanges: async () => {
				await this.operations.waitForAllSettled();
				if (this.syncPromise) await this.syncPromise.catch(() => {});
			}
		});
		this.installQueue =
			resolved.installQueue ??
			new OfficialPluginInstallQueue({
				runner: (manifest, manifestUrl, options) => this.install(manifest, manifestUrl, options),
				getInstalledRevision: (id) => this.installedStore.getPluginRevision(id),
				onTaskFailed: (task) => {
					this.engine.notify(
						hostT('snackbar.install.failed', { message: task.error ?? '' }),
						'error'
					);
				}
			});
	}

	private assertMutable(): void {
		if (this.installedStore.isFrozen || this.installedStore.hostChanged) {
			throw new Error('Application update in progress; reload before changing plugins');
		}
	}

	private markReady(id: string): void {
		this.failures.delete(id);
		this.updateStatuses.set(id, { status: 'ready' });
	}

	private markFailure(id: string, error: unknown): void {
		const message = String(error);
		this.failures.set(id, message);
		this.updateStatuses.set(id, { status: 'failed', error: message });
	}

	isPreinstalledPlugin(id: string): boolean {
		return this.profile?.preinstall.some((entry) => entry.id === id) ?? false;
	}
	listFailures(): ReadonlyMap<string, string> {
		return this.failures;
	}
	private assertUserRemoval(id: string): void {
		if (this.isPreinstalledPlugin(id)) throw new Error(`Preinstalled plugin ${id} is required`);
		this.engine.assertPluginRemovable(id);
	}

	preload(): Promise<void> {
		if (this.disposed) return Promise.resolve();
		return this.hostUpdates.preload();
	}

	async prepareProfile(profile: ChronosProfile): Promise<void> {
		this.lifecycle.signal.throwIfAborted();
		validateProfile(profile);
		this.profile = profile;
		await this.hostUpdates.start(this.lifecycle.signal);
		if (!this.installedStore.isSeeded) {
			if (profile.preferences) await this.engine.updatePreferences(profile.preferences);
			await this.installedStore.markSeeded();
		}
		const id = profile.defaultTheme.pluginId;
		const cached = this.installedStore.find(id);
		if (cached && this.isCompatible(cached)) {
			try {
				if (!(await this.activateCachedRecord(cached)))
					throw new Error('Default theme changed during activation');
				this.engine.validateDefaultTheme(profile.defaultTheme);
				if (this.installedStore.getRemoved().includes(id)) await this.installedStore.upsert(cached);
			} catch (error) {
				console.error('[preinstall] Default cache could not activate', error);
				await this.installPreinstall(id);
			}
		} else await this.installPreinstall(id);
		this.engine.configureDefaultTheme(profile.defaultTheme);
	}

	private async installPreinstall(id: string): Promise<void> {
		const entry = this.profile?.preinstall.find((p) => p.id === id);
		if (!entry || !this.profile) throw new Error(`Unknown preinstall: ${id}`);
		const resolveManifest = async (catalogUrl: string) => {
			const catalog = await this.fetchCatalog(catalogUrl);
			const url = catalog.manifests.find((u) => u.endsWith(`/${id}.manifest.json`));
			if (!url) throw new Error(`Preinstall missing from official catalog: ${id}`);
			const manifest = await this.fetchManifest(url);
			if (manifest.id !== id) throw new Error(`Preinstall manifest ID mismatch: ${id}`);
			return { manifest, url };
		};
		const { manifest, url } = await resolveManifest(BUNDLED_CATALOG_URL).catch((error) => {
			this.lifecycle.signal.throwIfAborted();
			if (dev || this.hostUpdates.hostBuild?.target === 'mobile') throw error;
			// A missing precache entry can fetch a newer deployment's mutable catalog.
			// Recover from this host version's published catalog, retaining all validation.
			return resolveManifest(officialCatalogUrl(this.hostVersion, false));
		});
		await this.install(manifest, url, {
			silent: true,
			system: true,
			preinstall: { profileId: this.profile.profileId, config: entry.config }
		});
	}

	async retryPreinstall(): Promise<void> {
		await this.restorePreinstalls(() => true);
		this.installedStore.notify();
	}

	private async restorePreinstalls(include: (id: string) => boolean): Promise<void> {
		if (!this.profile) return;
		const healthyIds = new Set(
			this.listInstalled()
				.filter((record) => this.isCompatible(record) && !this.failures.has(record.manifest.id))
				.map((record) => record.manifest.id)
		);
		for (const entry of this.profile.preinstall) {
			if (!include(entry.id) || healthyIds.has(entry.id)) continue;
			this.lifecycle.signal.throwIfAborted();
			try {
				const cached = this.installedStore.find(entry.id);
				if (cached && this.isCompatible(cached)) {
					try {
						if (!(await this.activateCachedRecord(cached))) await this.installPreinstall(entry.id);
					} catch {
						await this.installPreinstall(entry.id);
					}
				} else await this.installPreinstall(entry.id);
				this.failures.delete(entry.id);
			} catch (error) {
				this.failures.set(entry.id, String(error));
			}
		}
		for (const id of this.installedStore.getRemoved()) {
			const record = this.installedStore.find(id);
			if (include(id) && record && this.isPreinstalledPlugin(id))
				await this.installedStore.upsert(record);
		}
	}

	async init(onShellReady?: () => void): Promise<void> {
		return (this.initPromise ??= this.initialize(onShellReady).catch((error) => {
			this.initPromise = undefined;
			throw error;
		}));
	}

	private async initialize(onShellReady?: () => void): Promise<void> {
		if (this.initialized || this.disposed) return;
		await this.hostUpdates.start(this.lifecycle.signal);
		// Unknown plugins can contribute tabs or calendar data. Only defer known
		// background providers and official themes that aren't selected.
		const deferred = new Set<string>();
		if (onShellReady) {
			const preferred = this.engine.state.userPreferences.visualThemeId;
			for (const entry of this.profile?.preinstall ?? []) {
				if (BACKGROUND_PLUGINS.has(entry.id)) deferred.add(entry.id);
			}
			for (const { manifest, manifestUrl } of this.installedStore.getCache()) {
				if (!isOfficialCatalogManifestUrl(manifestUrl, manifest.id)) continue;
				if (
					BACKGROUND_PLUGINS.has(manifest.id) ||
					(manifest.type === 'theme' &&
						manifest.themeId &&
						manifest.themeId !== preferred &&
						manifest.id !== this.profile?.defaultTheme.pluginId)
				)
					deferred.add(manifest.id);
			}
		}
		const critical = (id: string) => !deferred.has(id);
		await this.activateInstalledFromCache({ include: critical });
		await this.restorePreinstalls(critical);
		this.lifecycle.signal.throwIfAborted();
		onShellReady?.();
		if (deferred.size) {
			const background = (id: string) => deferred.has(id);
			await this.activateInstalledFromCache({ include: background });
			await this.restorePreinstalls(background);
		}
		this.lifecycle.signal.throwIfAborted();
		this.initialized = true;
		this.installedStore.notify();
		if (!this.skipNextHostSync && this.hostUpdates.hostBuild?.target !== 'mobile')
			void this.retryPendingUpdates();
		this.skipNextHostSync = false;
		this.storeSubscription = this.installedStore.onChanged(() => {
			if (this.installedStore.hostChanged) {
				this.dispose();
				if (typeof window !== 'undefined') window.location.reload();
				return;
			}
			this.requestRuntimeReconcile();
		});
		if (this.reconcileRequested) this.requestRuntimeReconcile();
		this.setupDevHmr();
	}

	private requestRuntimeReconcile(): void {
		if (this.disposed || this.factoryResetting) return;
		this.reconcileRequested = true;
		if (this.reconciling) return;
		// Start in a microtask so notifications during the first pass see its promise.
		this.reconciling = Promise.resolve()
			.then(async () => {
				while (this.reconcileRequested && !this.disposed && !this.factoryResetting) {
					this.reconcileRequested = false;
					await this.reconcileRuntime();
				}
			})
			.catch((error) => console.error('[plugin-reconcile]', error))
			.finally(() => {
				this.reconciling = undefined;
				if (this.reconcileRequested) this.requestRuntimeReconcile();
			});
	}

	private reconcileAfterOperation(pluginId: string): void {
		if (this.deferredReconciles.has(pluginId)) return;
		const operations = this.operations;
		const settled = operations.waitForSettled(pluginId).then(() => {
			if (this.deferredReconciles.get(pluginId) !== settled) return;
			this.deferredReconciles.delete(pluginId);
			if (this.operations === operations) this.requestRuntimeReconcile();
		});
		this.deferredReconciles.set(pluginId, settled);
	}

	private isCompatible(record: InstalledOfficialPluginRecord): boolean {
		return isOfficialCatalogManifestUrl(record.manifestUrl, record.manifest.id)
			? record.manifest.version === this.hostVersion
			: record.acceptedHostVersion === this.hostVersion;
	}

	getUpdateStatus(id: string) {
		return this.updateStatuses.get(id);
	}
	get installationStore() {
		return this.installedStore;
	}

	private syncWithHostCatalog(): Promise<void> {
		const signal = this.lifecycle.signal;
		return syncInstalledPluginsWithHost({
			hostVersion: this.hostVersion,
			preinstallIds: this.profile?.preinstall.map((plugin) => plugin.id) ?? [],
			catalogClient: this.catalogClient,
			getInstalledRecords: () => this.installedStore.getCache(),
			retryIds: [...this.failures.keys()],
			onStatus: (id, status, error) => {
				if (signal.aborted) return;
				this.updateStatuses.set(id, { status, error });
				this.installedStore.notify();
			},
			install: (manifest, manifestUrl, options) => {
				signal.throwIfAborted();
				return this.install(manifest, manifestUrl, { ...options, system: true, signal });
			}
		});
	}

	async retryPendingUpdates(): Promise<void> {
		if (appStartup.state.core === 'failed' || appStartup.state.plugins === 'failed') return;
		if (this.disposed || this.factoryResetting || this.installedStore.isFrozen) return;
		if (this.syncPromise) return this.syncPromise;
		const signal = this.lifecycle.signal;
		const operation = this.syncWithHostCatalog()
			.catch((error) => console.error('[plugin-update]', error))
			.then(() => {
				if (this.disposed || signal.aborted) return;
				const preferred = this.engine.state.userPreferences.visualThemeId;
				if (preferred && this.engine.themes.isSelectable(preferred))
					this.engine.setTheme(preferred);
				this.installedStore.notify();
			})
			.finally(() => {
				if (this.syncPromise === operation) this.syncPromise = undefined;
			});
		this.syncPromise = operation;
		return operation;
	}

	private async reconcileRuntime(): Promise<void> {
		if (this.factoryResetting || this.disposed) return;
		await this.installedStore.load();
		this.lifecycle.signal.throwIfAborted();
		for (const id of this.activeVersions.keys()) {
			if (this.operations.isBusy(id)) {
				this.reconcileAfterOperation(id);
				continue;
			}
			await this.operations.run(
				id,
				async () => {
					const record = this.installedStore.find(id);
					if (
						!record ||
						!this.isCompatible(record) ||
						this.activeVersions.get(id) !== record.revision
					) {
						await this.runtimeActivator.deactivate(id, { revertThemes: false });
						this.activeVersions.delete(id);
					}
				},
				{ signal: this.lifecycle.signal }
			);
		}
		if (!this.installedStore.isFrozen) {
			await this.activateInstalledFromCache({
				skipIds: new Set(this.operations.getBusyIds())
			});
		}
	}

	private async activateCachedRecord(
		record: InstalledOfficialPluginRecord,
		batch?: {
			previous: Promise<void>;
			finish: () => void;
			refresh: () => Promise<unknown>;
			styles?: DocumentFragment;
		}
	): Promise<boolean> {
		return this.operations.run(
			record.manifest.id,
			async ({ signal }) => {
				signal.throwIfAborted();
				const current = this.installedStore.find(record.manifest.id);
				if (!current || current.revision !== record.revision || !this.isCompatible(current)) {
					this.reconcileRequested = true;
					return false;
				}
				if (
					this.runtimeActivator.isActive(record.manifest.id) &&
					this.activeVersions.get(record.manifest.id) === record.revision
				)
					return true;
				let activated = false;
				try {
					await this.runtimeActivator.activate(record, {
						beforeRegister: batch?.previous,
						styles: batch?.styles,
						signal
					});
					activated = true;
					if (batch) {
						batch.finish();
						await batch.refresh();
					} else await this.installedStore.load();
					signal.throwIfAborted();
					const retained = this.installedStore.find(record.manifest.id);
					if (
						this.installedStore.hostChanged ||
						!retained ||
						retained.revision !== record.revision ||
						!this.isCompatible(retained)
					) {
						await this.runtimeActivator.deactivate(record.manifest.id, { revertThemes: false });
						this.activeVersions.delete(record.manifest.id);
						this.reconcileRequested = true;
						return false;
					}
					this.activeVersions.set(record.manifest.id, record.revision);
					return true;
				} catch (error) {
					if (activated) {
						await this.runtimeActivator.deactivate(record.manifest.id, { revertThemes: false });
						this.activeVersions.delete(record.manifest.id);
					}
					throw error;
				}
			},
			{ signal: this.lifecycle.signal }
		);
	}

	async prepareHostUpdate(
		update: HostPluginPreparation,
		progress?: (percent: number) => void,
		options?: { signal?: AbortSignal }
	): Promise<string> {
		return this.hostUpdates.prepare(update, {
			lifecycleSignal: this.lifecycle.signal,
			signal: options?.signal,
			onProgress: progress
		});
	}

	async cancelHostPreparation(token: string): Promise<void> {
		await this.hostUpdates.cancel(token);
	}

	private setupDevHmr(): void {
		if (!import.meta.env.DEV) return;
		void import('./official-plugin-hmr').then(({ setupPluginHmr }) => {
			if (this.disposed) return;
			this.hmrDisposable?.dispose();
			this.hmrDisposable = setupPluginHmr(this, this.engine);
		});
	}

	private async activateInstalledFromCache(options?: {
		skipIds?: Set<string>;
		include?: (id: string) => boolean;
	}): Promise<void> {
		const eligible: InstalledOfficialPluginRecord[] = [];
		for (const record of this.installedStore.getCache()) {
			this.lifecycle.signal.throwIfAborted();
			const id = record.manifest.id;
			if (options?.include && !options.include(id)) continue;
			if (options?.skipIds?.has(id) || this.operations.isBusy(id)) {
				this.reconcileAfterOperation(id);
				continue;
			}
			const current = this.installedStore.find(id);
			if (!current || current.revision !== record.revision) {
				this.reconcileRequested = true;
				continue;
			}
			if (!this.isCompatible(record)) {
				this.updateStatuses.set(id, {
					status: isOfficialCatalogManifestUrl(record.manifestUrl, id)
						? 'pending'
						: 'confirmation-required'
				});
				continue;
			}
			if (!this.runtimeActivator.isActive(id)) {
				eligible.push(record);
			}
		}
		if (eligible.length === 0) return;
		// Reserve each operation until the shared post-activation revision check.
		// A failed/skipped item also releases its successor, but cannot bypass an earlier item.
		let previous = Promise.resolve();
		const turns = eligible.map(() => {
			let finish!: () => void;
			const done = new Promise<void>((resolve) => {
				finish = resolve;
			});
			const turn = { previous, finish };
			previous = Promise.all([previous, done]).then(() => {});
			return turn;
		});
		const styles =
			typeof document !== 'undefined' && eligible.length > 1
				? document.createDocumentFragment()
				: undefined;
		let refreshed: Promise<unknown> | undefined;
		const refresh = () => (refreshed ??= previous.then(() => this.installedStore.load()));
		let anyReady = false;
		await Promise.all(
			eligible.map(async (record, index) => {
				const id = record.manifest.id;
				const turn = turns[index]!;
				try {
					if (!(await this.activateCachedRecord(record, { ...turn, refresh, styles }))) return;
					this.markReady(id);
					anyReady = true;
				} catch (err) {
					if (this.lifecycle.signal.aborted || isAbortError(err)) return;
					this.markFailure(id, err);
					console.error(`[OfficialPluginService] Failed to load plugin ${id}:`, err);
				} finally {
					turn.finish();
				}
			})
		);
		this.lifecycle.signal.throwIfAborted();
		if (styles?.childNodes.length) document.head.appendChild(styles);
		if (anyReady && this.initialized) this.installedStore.notify();
	}

	onChanged(listener: () => void): Disposable {
		return this.installedStore.onChanged(listener);
	}

	async fetchCatalog(catalogUrl = officialCatalogUrl(this.hostVersion)) {
		const catalog = await this.catalogClient.fetchCatalog(catalogUrl);
		if (
			catalogUrl === officialCatalogUrl(this.hostVersion, false) ||
			catalogUrl === BUNDLED_CATALOG_URL
		) {
			const remoteDirectory = catalogUrl.startsWith('https:')
				? new URL('./manifests/', catalogUrl).href
				: undefined;
			if (
				catalog.manifests.some(
					(url) =>
						!isOfficialCatalogManifestUrl(url) ||
						(remoteDirectory && !url.startsWith(remoteDirectory))
				)
			) {
				throw new Error('Invalid official catalog manifest source');
			}
		}
		return catalog;
	}

	async fetchManifest(manifestUrl: string) {
		const manifest = await this.catalogClient.fetchManifest(manifestUrl);
		assertOfficialManifestVersion(manifest, manifestUrl, this.hostVersion);
		return manifest;
	}

	async installFromManifestUrl(manifestUrl: string): Promise<void> {
		const signal = this.lifecycle.signal;
		signal.throwIfAborted();
		assertValidManifestInstallUrl(manifestUrl);
		const manifest = await this.fetchManifest(manifestUrl);
		signal.throwIfAborted();
		await this.install(manifest, manifestUrl, { signal });
	}

	async applyHotUpdate(
		data: {
			id: string;
			type?: 'theme' | 'tool' | 'source' | 'codec';
			manifest?: Record<string, unknown>;
			code: string | null;
			cssCode: string | null;
			colorsJson: string | null;
			iconThemeJson: string | null;
		},
		options?: { signal?: AbortSignal }
	): Promise<InstalledOfficialPluginRecord> {
		if (this.disposed) throw new DOMException('Aborted', 'AbortError');
		return this.operations.run(
			data.id,
			async ({ signal }) => {
				const existing = this.installedStore.find(data.id);
				if (!existing) throw new Error(`Plugin not installed: ${data.id}`);

				const isTheme = data.type === 'theme' || existing.manifest.type === 'theme';
				const nextManifest = data.manifest
					? {
							...existing.manifest,
							...data.manifest,
							id: existing.manifest.id,
							allowedDomains: data.manifest.allowedDomains,
							capabilities: data.manifest.capabilities
						}
					: existing.manifest;

				const candidate: InstalledOfficialPluginRecord = {
					...existing,
					manifest: nextManifest as InstalledOfficialPluginRecord['manifest'],
					code: data.code,
					cssCode: data.cssCode,
					colorsJson: isTheme ? data.colorsJson : null,
					iconThemeJson: isTheme ? data.iconThemeJson : null
				};

				for (const { urlField, hashField, recordField } of PLUGIN_ASSET_SPECS) {
					signal.throwIfAborted();
					const content = candidate[recordField];
					if (content) {
						candidate.manifest = {
							...candidate.manifest,
							[hashField]: await this.engine.runtime.sha256(content)
						};
					} else {
						candidate.manifest = { ...candidate.manifest };
						delete candidate.manifest[urlField];
						delete candidate.manifest[hashField];
					}
				}

				signal.throwIfAborted();
				assertOfficialManifestVersion(candidate.manifest, candidate.manifestUrl, this.hostVersion);
				const resolvedManifest = resolveManifestForDownload(
					candidate.manifest,
					candidate.manifestUrl
				);
				const wallpaper =
					candidate.colorsJson && JSON.parse(candidate.colorsJson).wallpaper
						? await this.assetPipeline.downloadThemeWallpaper(
								candidate.colorsJson,
								resolvedManifest.colorsUrl,
								signal
							)
						: undefined;
				signal.throwIfAborted();
				return this.replacePluginAssets(candidate, {
					expectedRevision: existing.revision ?? 0,
					wallpaper,
					preserveInstalledAt: true,
					signal,
					revertThemesOnDeactivate: false
				});
			},
			{ cancelExisting: true, signal: options?.signal }
		);
	}

	private async swapAssetsWithRollback(
		candidate: InstalledOfficialPluginRecord,
		options: {
			expectedRevision: number;
			preserveInstalledAt?: boolean;
			revertThemesOnDeactivate?: boolean;
			signal?: AbortSignal;
			validate?: () => void;
		}
	): Promise<InstalledOfficialPluginRecord> {
		const pluginId = candidate.manifest.id;
		const existing = this.installedStore.find(pluginId);
		if (this.installedStore.getPluginRevision(pluginId) !== options.expectedRevision) {
			throw new Error('Plugin changed during download; retry');
		}
		const hadActiveRuntime = this.runtimeActivator.isActive(pluginId);
		const record: InstalledOfficialPluginRecord = {
			...candidate,
			installedAt:
				options.preserveInstalledAt && existing ? existing.installedAt : candidate.installedAt,
			manifestUrl: candidate.manifestUrl ?? existing?.manifestUrl
		};
		let runtimeTouched = false;
		try {
			options.signal?.throwIfAborted();
			if (existing && hadActiveRuntime) {
				await this.runtimeActivator.deactivate(pluginId, {
					revertThemes: options.revertThemesOnDeactivate ?? false
				});
				runtimeTouched = true;
			}
			options.signal?.throwIfAborted();
			runtimeTouched = true;
			await this.runtimeActivator.activate(record, { deferAcceptance: true });
			options.signal?.throwIfAborted();
			if (this.disposed) throw new DOMException('Aborted', 'AbortError');
			options.validate?.();
			await this.installedStore.upsert(record, options.expectedRevision);
			const saved = this.installedStore.find(pluginId)!;
			this.runtimeActivator.accept(saved);
			runtimeTouched = false;
			return saved;
		} catch (cause) {
			if (runtimeTouched) {
				try {
					await this.runtimeActivator.deactivate(pluginId, {
						revertThemes: options.revertThemesOnDeactivate ?? true
					});
					if (existing && hadActiveRuntime && !this.disposed) {
						await this.installedStore.load();
						const retained = this.installedStore.find(pluginId);
						if (retained && retained.revision === existing.revision) {
							await this.runtimeActivator.activate(existing);
							try {
								await this.installedStore.load();
							} catch (error) {
								try {
									await this.runtimeActivator.deactivate(pluginId, { revertThemes: false });
								} catch (cleanupError) {
									throw new AggregateError(
										[error, cleanupError],
										'Could not verify or release restored plugin'
									);
								}
								throw error;
							}
							const restored = this.installedStore.find(pluginId);
							if (this.disposed || !restored || restored.revision !== existing.revision) {
								await this.runtimeActivator.deactivate(pluginId, { revertThemes: false });
							}
						}
					}
				} catch (rollbackError) {
					throw new PluginReplacementRollbackError(pluginId, cause, rollbackError);
				}
			}
			throw cause;
		}
	}

	private async replacePluginAssets(
		candidate: InstalledOfficialPluginRecord,
		options?: {
			expectedRevision?: number;
			preserveInstalledAt?: boolean;
			revertThemesOnDeactivate?: boolean;
			signal?: AbortSignal;
			wallpaper?: Blob;
		}
	): Promise<InstalledOfficialPluginRecord> {
		const id = candidate.manifest.id;
		const expectedRevision = options?.expectedRevision ?? this.installedStore.getPluginRevision(id);
		const next = {
			...candidate,
			wallpaperAssetId: options?.wallpaper ? `theme:${id}:${crypto.randomUUID()}` : undefined,
			wallpaperBlob: options?.wallpaper
		};
		const required =
			this.profile?.defaultTheme.pluginId === id ? this.profile.defaultTheme : undefined;
		let result: InstalledOfficialPluginRecord;
		try {
			const replace = () =>
				this.swapAssetsWithRollback(next, {
					...options,
					expectedRevision,
					validate: required ? () => this.engine.validateDefaultTheme(required) : undefined
				});
			result = required ? await this.engine.withPluginReplacement(id, replace) : await replace();
		} catch (error) {
			if (error instanceof PluginReplacementRollbackError && this.installedStore.find(id)) {
				this.activeVersions.delete(id);
				this.markFailure(id, error);
			}
			throw error;
		} finally {
			if (!this.disposed && required && this.engine.themes.isSelectable(required.themeId))
				this.engine.configureDefaultTheme(required);
		}
		this.activeVersions.set(id, this.installedStore.find(id)?.revision);
		this.markReady(id);
		return result;
	}

	async install(
		manifest: PluginManifest,
		manifestUrl?: string,
		options?: Parameters<OfficialPluginService['performInstall']>[2]
	): Promise<boolean> {
		if (this.disposed) throw new DOMException('Aborted', 'AbortError');
		return this.operations.run(
			manifest.id,
			async ({ signal }) => {
				const installed = await this.performInstall(manifest, manifestUrl, { ...options, signal });
				// performInstall commits through installedStore.upsert(), which already hydrates the store.
				if (!this.disposed && !installed) await this.installedStore.load();
				this.installedStore.notify();
				return installed;
			},
			{ signal: options?.signal }
		);
	}

	private async performInstall(
		manifest: PluginManifest,
		manifestUrl?: string,
		options?: {
			silent?: boolean;
			system?: boolean;
			expectedInstalledRevision?: number;
			preinstall?: { profileId: string; config?: Record<string, unknown> };
			signal?: AbortSignal;
			onProgress?: (progress: {
				stage: PluginInstallStage;
				percent: number;
				message?: string;
			}) => void;
		}
	): Promise<boolean> {
		options?.signal?.throwIfAborted();
		this.lifecycle.signal.throwIfAborted();
		if (Array.isArray(manifest?.allowedDomains) && manifest.allowedDomains.length > 0) {
			await ensurePublicSuffixRulesLoaded();
		}
		validatePluginManifest(manifest);
		const existingBeforeLoad = this.installedStore.find(manifest.id);
		const sourceUrl =
			manifestUrl ?? (options?.system ? existingBeforeLoad?.manifestUrl : undefined);
		if (
			(RESERVED_OFFICIAL_PLUGIN_IDS.includes(manifest.id) ||
				isOfficialCatalogManifestUrl(existingBeforeLoad?.manifestUrl, manifest.id)) &&
			!isOfficialCatalogManifestUrl(sourceUrl, manifest.id)
		) {
			throw new Error('Official plugin IDs cannot be installed from external sources');
		}
		assertOfficialManifestVersion(manifest, sourceUrl, this.hostVersion);
		if (!options?.system) this.assertUserRemoval(manifest.id);

		await this.installedStore.load();
		this.assertMutable();
		const existingSnapshot = this.installedStore.find(manifest.id);
		const expectedRevision = this.installedStore.getPluginRevision(manifest.id);
		// A queued install or catalog refresh must not overwrite a newer user decision.
		if (
			options?.expectedInstalledRevision !== undefined &&
			expectedRevision !== options.expectedInstalledRevision
		)
			return false;

		const mergedSignal = mergeAbortSignals(
			options?.signal ? [options.signal, this.lifecycle.signal] : [this.lifecycle.signal]
		);
		const { signal } = mergedSignal;

		try {
			signal.throwIfAborted();
			const assets = await this.assetPipeline.download(manifest, manifestUrl, {
				signal,
				onProgress: options?.onProgress
			});

			signal.throwIfAborted();
			await this.installedStore.load();
			this.assertMutable();
			if (this.installedStore.getPluginRevision(manifest.id) !== expectedRevision)
				throw new Error('Plugin changed during download; retry');

			options?.onProgress?.({ stage: 'installing', percent: 88 });
			const record: InstalledOfficialPluginRecord = {
				manifest,
				acceptedHostVersion: this.hostVersion,
				origin:
					existingSnapshot?.origin ??
					(options?.preinstall
						? { kind: 'profile', profileId: options.preinstall.profileId }
						: { kind: 'user' }),
				initialConfig: existingSnapshot
					? existingSnapshot.initialConfig
					: options?.preinstall?.config,
				code: assets.code ?? null,
				colorsJson: assets.colorsJson ?? null,
				iconThemeJson: assets.iconThemeJson ?? null,
				cssCode: assets.cssCode ?? null,
				manifestUrl: manifestUrl ?? existingSnapshot?.manifestUrl,
				installedAt: existingSnapshot?.installedAt ?? Date.now()
			};

			signal.throwIfAborted();
			options?.onProgress?.({ stage: 'installing', percent: 96 });
			await this.replacePluginAssets(record, {
				expectedRevision,
				wallpaper: assets.wallpaper,
				preserveInstalledAt: Boolean(existingSnapshot),
				revertThemesOnDeactivate: false,
				signal
			});

			options?.onProgress?.({ stage: 'completed', percent: 100 });
			if (!options?.silent) {
				this.engine.notify(hostT('plugins.notify.installed', { pluginId: manifest.id }), 'info');
			}
			return true;
		} catch (err: unknown) {
			if (signal.aborted || isAbortError(err)) throw new DOMException('Aborted', 'AbortError');
			throw err;
		} finally {
			mergedSignal.dispose();
		}
	}

	async uninstall(pluginId: string): Promise<void> {
		this.assertUserRemoval(pluginId);
		this.installQueue.cancel(pluginId);
		return this.operations.run(
			pluginId,
			async ({ signal }) => {
				await this.installedStore.load();
				this.assertMutable();
				signal.throwIfAborted();
				const previous = this.installedStore.find(pluginId);
				const wasActive = this.runtimeActivator.isActive(pluginId);
				const preferred = this.engine.state.userPreferences.visualThemeId;
				const ownedTheme =
					preferred !== undefined && this.runtimeActivator.providesTheme(pluginId, preferred);
				await this.runtimeActivator.deactivate(pluginId, { revertThemes: false });
				try {
					await this.installedStore.remove(pluginId, previous?.revision);
				} catch (error) {
					await this.installedStore.load();
					const retained = this.installedStore.find(pluginId);
					if (previous && wasActive && retained && retained.revision === previous.revision) {
						try {
							await this.runtimeActivator.activate(retained);
							this.failures.delete(pluginId);
						} catch (restoreError) {
							this.activeVersions.delete(pluginId);
							this.markFailure(pluginId, restoreError);
							throw new AggregateError(
								[error, restoreError],
								'Plugin uninstall failed and runtime could not be restored'
							);
						}
					}
					throw error;
				}
				this.activeVersions.delete(pluginId);
				this.failures.delete(pluginId);
				this.updateStatuses.delete(pluginId);
				if (ownedTheme && this.engine.state.userPreferences.visualThemeId === preferred)
					await this.engine.revertToDefaultThemes();
				this.installQueue.clearFinished(pluginId);
				this.engine.notify(hostT('plugins.notify.uninstalled', { pluginId }), 'info');
			},
			{ cancelExisting: true }
		);
	}

	async confirmHostCompatibility(pluginId: string): Promise<void> {
		return this.operations.run(pluginId, async ({ signal }) => {
			await this.installedStore.load();
			this.lifecycle.signal.throwIfAborted();
			signal.throwIfAborted();
			this.assertMutable();
			const record = this.installedStore.find(pluginId);
			if (!record) throw new Error(`Plugin not installed: ${pluginId}`);
			if (isOfficialCatalogManifestUrl(record.manifestUrl, pluginId))
				throw new Error('Official plugins do not require compatibility confirmation');
			if (record.acceptedHostVersion === this.hostVersion) return;
			await this.runtimeActivator.activate(record, { deferAcceptance: true });
			try {
				this.lifecycle.signal.throwIfAborted();
				signal.throwIfAborted();
				await this.installedStore.acceptHostVersion(
					pluginId,
					this.hostVersion,
					record.revision ?? -1
				);
				const updated = this.installedStore.find(pluginId)!;
				this.runtimeActivator.accept(updated);
				this.activeVersions.set(pluginId, updated.revision);
				this.updateStatuses.set(pluginId, { status: 'ready' });
				this.installedStore.notify();
			} catch (error) {
				await this.runtimeActivator.deactivate(pluginId, { revertThemes: true });
				throw error;
			}
			this.engine.notify(hostT('plugins.notify.confirmed', { pluginId }), 'info');
		});
	}

	async getPluginConfig<T extends Record<string, unknown>>(pluginId: string): Promise<T | null> {
		return this.engine.storage.getPluginData<T>(pluginId, PLUGIN_CONFIG_STORAGE_KEY);
	}

	listInstalled(): ReadonlyArray<InstalledOfficialPluginRecord> {
		return this.installedStore.getCache();
	}

	/** External plans publish only after replacements, rollback and reconciliation settle. */
	async waitForSettled(): Promise<void> {
		for (;;) {
			await this.operations.waitForAllSettled();
			await this.reconciling;
			await this.syncPromise;
			await Promise.all(this.deferredReconciles.values());
			if (
				!this.operations.getBusyIds().length &&
				!this.reconciling &&
				!this.deferredReconciles.size &&
				!this.syncPromise
			)
				break;
		}
		if (this.disposed) throw new Error('Plugin service is disposed');
		const failed = this.installedStore
			.getCache()
			.filter(
				(record) =>
					this.failures.has(record.manifest.id) ||
					(this.isCompatible(record) && !this.runtimeActivator.isActive(record.manifest.id))
			);
		if (failed.length) {
			throw new Error(
				`Plugin restoration failed: ${failed.map((record) => record.manifest.id).join(', ')}`
			);
		}
	}

	getInstalled(pluginId: string): InstalledOfficialPluginRecord | undefined {
		return this.installedStore.find(pluginId);
	}

	isPluginActive(pluginId: string): boolean {
		return this.runtimeActivator.isActive(pluginId);
	}

	async assertFactoryResetAllowed(): Promise<void> {
		await this.hostUpdates.assertResetAllowed();
	}

	async resetAfterFactoryClear(): Promise<void> {
		await this.assertFactoryResetAllowed();
		this.factoryResetting = true;
		this.lifecycle.abort();
		this.installQueue.cancelAll();
		this.storeSubscription?.dispose();
		this.storeSubscription = undefined;
		const pending = this.operations.waitForAllSettled();
		this.operations.dispose();
		await Promise.allSettled([pending, this.syncPromise, this.reconciling]);
		this.engine.clearDefaultTheme();
		await this.runtimeActivator.deactivateAll();
		this.installedStore.clear();
		this.failures.clear();
		this.activeVersions.clear();
		this.deferredReconciles.clear();
		this.updateStatuses.clear();
		this.initialized = false;
		this.hostUpdates.reset();
		this.syncPromise = undefined;
		this.initPromise = undefined;
	}

	resumeAfterFactoryClear(): void {
		this.operations = new PluginOperationCoordinator();
		this.lifecycle = new AbortController();
		this.factoryResetting = false;
		this.skipNextHostSync = true;
	}

	dispose(): void {
		this.disposed = true;
		this.lifecycle.abort();
		this.engine.clearDefaultTheme();
		this.operations.dispose();
		this.deferredReconciles.clear();
		this.storeSubscription?.dispose();
		this.installedStore.dispose();
		this.hmrDisposable?.dispose();
		this.installQueue.dispose();
		this.runtimeActivator.disposeAll();
	}
}
