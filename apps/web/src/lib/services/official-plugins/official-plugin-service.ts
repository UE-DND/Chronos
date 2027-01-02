import { dev } from '$app/env';
import { appStartup } from '#lib/boot/startup.svelte.ts';
import { ImageRepository } from '#lib/storage/image-repository.ts';
import { assertValidManifestInstallUrl } from './manifest-url';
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
import { PluginRuntimeReconciler } from './runtime-reconcile';
import { installationAssets, OfficialPluginAssetPipeline } from './asset-pipeline';
import { OfficialPluginCatalogClient } from './catalog-client';
import { OfficialPluginInstalledStore } from './installed-store';
import type { PluginHotUpdate, InstalledOfficialPluginRecord } from './official-plugin-types';
import { OfficialPluginRuntimeActivator } from './runtime-activator';
import { validatePluginManifest } from './plugin-bundle';
import { OfficialPluginInstallQueue, type PluginInstallOptions } from './install-queue';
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

export type { InstalledOfficialPluginRecord };

// The clock plugin can restore a frozen date, changing the first displayed week.
const BACKGROUND_PLUGINS = new Set(['codec-share', 'tool-qrcode', 'source-cqut', 'tool-error-log']);

interface InstallOptions extends PluginInstallOptions {
	silent?: boolean;
	system?: boolean;
	preinstall?: { profileId: string; config?: Record<string, unknown> };
}

interface OfficialPluginServiceDeps {
	catalogClient: OfficialPluginCatalogClient;
	assetPipeline: OfficialPluginAssetPipeline;
	installedStore: OfficialPluginInstalledStore;
	runtimeActivator: OfficialPluginRuntimeActivator;
	installQueue?: OfficialPluginInstallQueue;
	hostVersion?: string;
	hostBuild?: HostBuildIdentity;
}

export function createOfficialPluginService(engine: ChronosEngine, database: ChronosDB = db) {
	const installedStore = new OfficialPluginInstalledStore(
		createPluginInstallationRepository(database)
	);
	return new OfficialPluginService(engine, {
		hostBuild: HOST_BUILD,
		catalogClient: new OfficialPluginCatalogClient(engine),
		assetPipeline: new OfficialPluginAssetPipeline(engine),
		installedStore,
		runtimeActivator: new OfficialPluginRuntimeActivator(
			engine,
			(pluginId) => installedStore.find(pluginId),
			new ImageRepository(database)
		)
	});
}

export class OfficialPluginService implements Disposable {
	private profile?: ChronosProfile;
	private readonly listeners = new Set<() => void>();
	private initialized = false;
	private initPromise?: Promise<void>;
	private lifecycle = new AbortController();
	private runtime: PluginRuntimeReconciler;
	private syncPromise?: Promise<void>;
	private factoryResetting = false;
	private skipNextHostSync = false;
	private readonly hostUpdates: HostUpdateTransactionService;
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
		deps: OfficialPluginServiceDeps
	) {
		this.catalogClient = deps.catalogClient;
		this.assetPipeline = deps.assetPipeline;
		this.installedStore = deps.installedStore;
		this.runtimeActivator = deps.runtimeActivator;
		this.hostVersion = deps.hostVersion ?? APP_VERSION;
		this.runtime = this.createRuntime();
		this.installedStore.onChanged((change) => {
			if (this.installedStore.hostChanged) {
				this.dispose();
				if (typeof window !== 'undefined') window.location.reload();
				return;
			}
			if (change === 'reconcile') this.runtime.request();
			else this.notify();
		});
		this.hostUpdates = new HostUpdateTransactionService(deps.hostBuild, {
			installedStore: this.installedStore,
			catalogClient: this.catalogClient,
			assetPipeline: this.assetPipeline,
			waitForPluginChanges: () => this.waitForPluginChanges('host-update')
		});
		this.installQueue =
			deps.installQueue ??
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

	private createRuntime() {
		return new PluginRuntimeReconciler(
			this.engine,
			this.installedStore,
			this.runtimeActivator,
			this.hostVersion,
			this.lifecycle.signal,
			() => this.notify()
		);
	}

	isPreinstalledPlugin(id: string): boolean {
		return this.profile?.preinstall.some((entry) => entry.id === id) ?? false;
	}
	listFailures(): ReadonlyMap<string, string> {
		return this.runtime.failures;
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
		this.runtime.defaultTheme = profile.defaultTheme;
		await this.hostUpdates.start(this.lifecycle.signal);
		if (!this.installedStore.isSeeded) {
			if (profile.preferences) await this.engine.updatePreferences(profile.preferences);
			await this.installedStore.markSeeded();
		}
		const id = profile.defaultTheme.pluginId;
		const cached = this.installedStore.find(id);
		if (cached && this.runtime.isCompatible(cached)) {
			try {
				if (!(await this.runtime.activateCached(cached)))
					throw new Error('Default theme changed during activation');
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
		this.notify();
	}

	private async restorePreinstalls(include: (id: string) => boolean): Promise<void> {
		if (!this.profile) return;
		const healthyIds = new Set(
			this.listInstalled()
				.filter(
					(record) =>
						this.runtime.isCompatible(record) && !this.runtime.failures.has(record.manifest.id)
				)
				.map((record) => record.manifest.id)
		);
		for (const entry of this.profile.preinstall) {
			if (!include(entry.id) || healthyIds.has(entry.id)) continue;
			this.lifecycle.signal.throwIfAborted();
			try {
				const cached = this.installedStore.find(entry.id);
				if (cached && this.runtime.isCompatible(cached)) {
					try {
						if (!(await this.runtime.activateCached(cached)))
							await this.installPreinstall(entry.id);
					} catch {
						await this.installPreinstall(entry.id);
					}
				} else await this.installPreinstall(entry.id);
				this.runtime.failures.delete(entry.id);
			} catch (error) {
				this.runtime.failures.set(entry.id, String(error));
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
		await this.runtime.restore(critical);
		await this.restorePreinstalls(critical);
		this.lifecycle.signal.throwIfAborted();
		onShellReady?.();
		if (deferred.size) {
			const background = (id: string) => deferred.has(id);
			await this.runtime.restore(background);
			await this.restorePreinstalls(background);
		}
		this.lifecycle.signal.throwIfAborted();
		this.initialized = true;
		this.notify();
		if (!this.skipNextHostSync && this.hostUpdates.hostBuild?.target !== 'mobile')
			void this.retryPendingUpdates();
		this.skipNextHostSync = false;
		this.runtime.start();
		this.setupDevHmr();
	}

	getUpdateStatus(id: string) {
		return this.runtime.updates.get(id);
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
			retryIds: [...this.runtime.failures.keys()],
			onStatus: (id, status, error) => {
				if (signal.aborted) return;
				this.runtime.updates.set(id, { status, error });
				this.notify();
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
				this.notify();
			})
			.finally(() => {
				if (this.syncPromise === operation) this.syncPromise = undefined;
			});
		this.syncPromise = operation;
		return operation;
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

	onChanged(listener: () => void): Disposable {
		this.listeners.add(listener);
		return { dispose: () => this.listeners.delete(listener) };
	}

	private notify(): void {
		for (const listener of this.listeners) {
			try {
				listener();
			} catch (error) {
				console.error(error);
			}
		}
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
		data: PluginHotUpdate,
		options?: { signal?: AbortSignal }
	): Promise<InstalledOfficialPluginRecord> {
		if (this.disposed) throw new DOMException('Aborted', 'AbortError');
		return this.runtime.operations.run(
			data.id,
			async ({ signal }) => {
				const existing = this.installedStore.find(data.id);
				if (!existing) throw new Error(`Plugin not installed: ${data.id}`);

				const candidate = await this.assetPipeline.prepareHotUpdate(
					existing,
					data,
					this.hostVersion,
					signal
				);
				return this.replacePluginAssets(candidate, {
					expectedRevision: existing.revision ?? 0,
					signal
				});
			},
			{ cancelExisting: true, signal: options?.signal }
		);
	}

	private async replacePluginAssets(
		next: InstalledOfficialPluginRecord,
		options: { expectedRevision: number; signal: AbortSignal }
	): Promise<InstalledOfficialPluginRecord> {
		const id = next.manifest.id;
		const { signal, expectedRevision } = options;
		this.assertMutable();
		const existing = this.installedStore.find(id);
		if (this.installedStore.getPluginRevision(id) !== expectedRevision)
			throw new Error('Plugin changed during download; retry');
		return this.runtime.withReplacement(id, async () => {
			signal.throwIfAborted();
			const previous = this.runtimeActivator.isActive(id) ? existing : undefined;
			if (previous) await this.runtimeActivator.deactivate(id, { revertThemes: false });
			try {
				signal.throwIfAborted();
				await this.runtimeActivator.activate(next, { deferAcceptance: true, signal });
				signal.throwIfAborted();
				this.runtime.validateTheme(id);
				await this.installedStore.upsert(next, expectedRevision);
				const saved = this.installedStore.find(id)!;
				this.runtimeActivator.accept(saved);
				this.runtime.markReady(id);
				return saved;
			} catch (cause) {
				try {
					await this.runtimeActivator.deactivate(id, { revertThemes: false });
					if (previous) await this.runtime.restorePrevious(previous);
				} catch (rollbackError) {
					const failure = new AggregateError(
						[cause, rollbackError],
						`Failed to replace plugin ${id} and rollback previous runtime`
					);
					if (this.installedStore.has(id)) this.runtime.markFailure(id, failure);
					this.notify();
					throw failure;
				}
				throw cause;
			}
		});
	}

	async install(
		manifest: PluginManifest,
		manifestUrl?: string,
		options?: InstallOptions
	): Promise<boolean> {
		if (this.disposed) throw new DOMException('Aborted', 'AbortError');
		return this.runtime.operations.run(
			manifest.id,
			async ({ signal }) => {
				const installed = await this.performInstall(manifest, manifestUrl, { ...options, signal });
				this.notify();
				return installed;
			},
			{ signal: options?.signal }
		);
	}

	private async performInstall(
		manifest: PluginManifest,
		manifestUrl: string | undefined,
		options: InstallOptions & { signal: AbortSignal }
	): Promise<boolean> {
		options.signal.throwIfAborted();
		this.lifecycle.signal.throwIfAborted();
		if (Array.isArray(manifest?.allowedDomains) && manifest.allowedDomains.length > 0) {
			await ensurePublicSuffixRulesLoaded();
		}
		validatePluginManifest(manifest);
		await this.installedStore.load();
		this.assertMutable();
		const existingSnapshot = this.installedStore.find(manifest.id);
		const sourceUrl = manifestUrl ?? (options.system ? existingSnapshot?.manifestUrl : undefined);
		if (
			(RESERVED_OFFICIAL_PLUGIN_IDS.includes(manifest.id) ||
				isOfficialCatalogManifestUrl(existingSnapshot?.manifestUrl, manifest.id)) &&
			!isOfficialCatalogManifestUrl(sourceUrl, manifest.id)
		) {
			throw new Error('Official plugin IDs cannot be installed from external sources');
		}
		assertOfficialManifestVersion(manifest, sourceUrl, this.hostVersion);
		if (!options.system) this.assertUserRemoval(manifest.id);

		const expectedRevision = this.installedStore.getPluginRevision(manifest.id);
		// A queued install or catalog refresh must not overwrite a newer user decision.
		if (
			options.expectedInstalledRevision !== undefined &&
			expectedRevision !== options.expectedInstalledRevision
		)
			return false;

		const { signal } = options;
		try {
			signal.throwIfAborted();
			const assets = await this.assetPipeline.download(manifest, manifestUrl, {
				signal,
				onProgress: options.onProgress
			});

			signal.throwIfAborted();
			await this.installedStore.load();

			options.onProgress?.({ stage: 'installing', percent: 88 });
			const record: InstalledOfficialPluginRecord = {
				manifest,
				acceptedHostVersion: this.hostVersion,
				origin:
					existingSnapshot?.origin ??
					(options.preinstall
						? { kind: 'profile', profileId: options.preinstall.profileId }
						: { kind: 'user' }),
				initialConfig: existingSnapshot
					? existingSnapshot.initialConfig
					: options.preinstall?.config,
				...installationAssets(manifest.id, assets),
				manifestUrl: manifestUrl ?? existingSnapshot?.manifestUrl,
				installedAt: existingSnapshot?.installedAt ?? Date.now()
			};

			signal.throwIfAborted();
			options.onProgress?.({ stage: 'installing', percent: 96 });
			await this.replacePluginAssets(record, {
				expectedRevision,
				signal
			});

			options.onProgress?.({ stage: 'completed', percent: 100 });
			if (!options.silent) {
				this.engine.notify(hostT('plugins.notify.installed', { pluginId: manifest.id }), 'info');
			}
			return true;
		} catch (err: unknown) {
			if (!(err instanceof AggregateError) && (signal.aborted || isAbortError(err)))
				throw new DOMException('Aborted', 'AbortError');
			throw err;
		}
	}

	async uninstall(pluginId: string): Promise<void> {
		this.assertUserRemoval(pluginId);
		this.installQueue.cancel(pluginId);
		return this.runtime.operations.run(
			pluginId,
			async ({ signal }) => {
				await this.installedStore.load();
				this.assertMutable();
				signal.throwIfAborted();
				const previous = this.installedStore.find(pluginId);
				const expectedRevision = this.installedStore.getPluginRevision(pluginId);
				const wasActive = this.runtimeActivator.isActive(pluginId);
				const preferred = this.engine.state.userPreferences.visualThemeId;
				const ownedTheme =
					preferred !== undefined && this.runtimeActivator.providesTheme(pluginId, preferred);
				await this.runtimeActivator.deactivate(pluginId, { revertThemes: false });
				try {
					await this.installedStore.remove(pluginId, expectedRevision);
				} catch (error) {
					if (previous && wasActive) {
						try {
							await this.runtime.restorePrevious(previous);
						} catch (restoreError) {
							this.runtime.markFailure(pluginId, restoreError);
							this.notify();
							throw new AggregateError(
								[error, restoreError],
								'Plugin uninstall failed and runtime could not be restored'
							);
						}
					}
					throw error;
				}
				this.runtime.forget(pluginId);
				if (ownedTheme && this.engine.state.userPreferences.visualThemeId === preferred)
					await this.engine.revertToDefaultThemes();
				this.installQueue.clearFinished(pluginId);
				this.engine.notify(hostT('plugins.notify.uninstalled', { pluginId }), 'info');
			},
			{ cancelExisting: true }
		);
	}

	async confirmHostCompatibility(pluginId: string): Promise<void> {
		return this.runtime.operations.run(pluginId, async ({ signal }) => {
			await this.installedStore.load();
			this.lifecycle.signal.throwIfAborted();
			signal.throwIfAborted();
			this.assertMutable();
			const record = this.installedStore.find(pluginId);
			if (!record) throw new Error(`Plugin not installed: ${pluginId}`);
			if (isOfficialCatalogManifestUrl(record.manifestUrl, pluginId))
				throw new Error('Official plugins do not require compatibility confirmation');
			if (record.acceptedHostVersion === this.hostVersion) return;
			await this.runtimeActivator.activate(record, { deferAcceptance: true, signal });
			try {
				this.lifecycle.signal.throwIfAborted();
				signal.throwIfAborted();
				await this.installedStore.acceptHostVersion(
					pluginId,
					this.hostVersion,
					record.revision ?? 0
				);
				const updated = this.installedStore.find(pluginId)!;
				this.runtimeActivator.accept(updated);
				this.runtime.markReady(pluginId);
				this.notify();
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

	private async waitForPluginChanges(purpose: 'host-update' | 'publication'): Promise<void> {
		do {
			await this.runtime.waitForIdle();
			await this.syncPromise;
		} while (this.runtime.busy || this.syncPromise);
		if (this.disposed) throw new Error('Plugin service is disposed');
		// A host update may repair a broken plugin. Widget and notification plans need a healthy runtime.
		if (purpose === 'publication') this.runtime.assertHealthy();
	}

	waitForSettled(): Promise<void> {
		return this.waitForPluginChanges('publication');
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
		this.runtime.operations.dispose();
		await Promise.allSettled([this.runtime.waitForIdle(), this.syncPromise]);
		this.engine.clearDefaultTheme();
		await this.runtimeActivator.deactivateAll();
		this.installedStore.clear();
		this.runtime.failures.clear();
		this.runtime.updates.clear();
		this.initialized = false;
		this.hostUpdates.reset();
		this.syncPromise = undefined;
		this.initPromise = undefined;
	}

	resumeAfterFactoryClear(): void {
		this.lifecycle = new AbortController();
		this.runtime = this.createRuntime();
		this.factoryResetting = false;
		this.skipNextHostSync = true;
	}

	dispose(): void {
		this.disposed = true;
		this.lifecycle.abort();
		this.engine.clearDefaultTheme();
		this.runtime.operations.dispose();
		this.listeners.clear();
		this.installedStore.dispose();
		this.hmrDisposable?.dispose();
		this.installQueue.dispose();
		this.runtimeActivator.disposeAll();
	}
}
