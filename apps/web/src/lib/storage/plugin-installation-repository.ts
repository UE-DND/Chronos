import type { ChronosDB, PluginResourceRow } from './db';
import { CUSTOM_WALLPAPER_KEY } from './image-repository';
import {
	isPreparationActive,
	parseInstallationState,
	type PluginInstallationState,
	type PluginInstallationRepository
} from '#lib/services/official-plugins/installed-store.ts';
import {
	INSTALLED_STORAGE_KEY,
	OFFICIAL_PLUGINS_PLUGIN_ID,
	type InstalledOfficialPluginRecord
} from '#lib/services/official-plugins/official-plugin-types.ts';

const resourceFields = ['code', 'cssCode', 'colorsJson', 'iconThemeJson'] as const;

function hasInlineResources(record: InstalledOfficialPluginRecord): boolean {
	return resourceFields.some((field) => Object.hasOwn(record, field));
}

function resourceMatchesRecord(
	resource: PluginResourceRow,
	record: InstalledOfficialPluginRecord
): boolean {
	return resourceFields.every((field) => resource[field] === record[field]);
}

function createResourceRow(record: InstalledOfficialPluginRecord): PluginResourceRow {
	const resource: PluginResourceRow = { id: crypto.randomUUID(), pluginId: record.manifest.id };
	for (const field of resourceFields) {
		if (Object.hasOwn(record, field)) resource[field] = record[field];
	}
	return resource;
}

function copyInstallationRecords(state: PluginInstallationState): void {
	// Transactions must not strip resource bodies from snapshots supplied by callers.
	state.records = state.records.map((record) => ({ ...record }));
	if (state.prepared) {
		state.prepared = {
			...state.prepared,
			records: state.prepared.records.map((record) => ({ ...record }))
		};
	}
}

/** Metadata and resource references commit together; metadata-only changes never rewrite bodies. */
export function createPluginInstallationRepository(
	database: ChronosDB
): PluginInstallationRepository {
	const id = `${OFFICIAL_PLUGINS_PLUGIN_ID}:${INSTALLED_STORAGE_KEY}`;
	const cached = new Map<string, PluginResourceRow>();
	const allRecords = (state: PluginInstallationState) => [
		...state.records,
		...(state.prepared?.records ?? [])
	];
	const readMetadata = async () => {
		const row = await database.pluginData.get(id);
		const state = parseInstallationState(row ? JSON.parse(row.valueJson) : null);
		if (
			allRecords(state).some(
				(record) =>
					!record.resourceId || hasInlineResources(record) || Object.hasOwn(record, 'wallpaperBlob')
			)
		) {
			throw new Error('Invalid plugin resource references; reset development data manually');
		}
		return state;
	};
	const hydrate = async (
		state: PluginInstallationState,
		assets: Map<string, PluginResourceRow>,
		reuseResources = true
	) => {
		// Resource IDs are immutable. A change of body always creates a new UUID.
		const referenced = new Set(allRecords(state).map((record) => record.resourceId!));
		for (const key of assets.keys()) if (!referenced.has(key)) assets.delete(key);
		const missingIds = [...referenced].filter((key) => !reuseResources || !assets.has(key));
		if (missingIds.length) {
			const rows = await database.pluginResources.bulkGet(missingIds);
			missingIds.forEach((key, index) => {
				const row = rows[index];
				if (row) assets.set(key, row);
				else assets.delete(key);
			});
		}
		const expand = (record: InstalledOfficialPluginRecord) => {
			const resource = assets.get(record.resourceId!);
			if (!resource) return record;
			const { id: _id, pluginId: _pluginId, ...body } = resource;
			return { ...record, ...body };
		};
		state.records = state.records.map(expand);
		if (state.prepared) state.prepared.records = state.prepared.records.map(expand);
		return state;
	};
	return {
		read: async (options) => {
			if (options?.reuseResources && cached.size > 0) {
				const state = await database.transaction('r', [database.pluginData], readMetadata);
				const referenced = new Set(allRecords(state).map((record) => record.resourceId!));
				let allCached = true;
				for (const key of referenced) {
					if (!cached.has(key)) {
						allCached = false;
						break;
					}
				}
				if (allCached) {
					for (const key of cached.keys()) if (!referenced.has(key)) cached.delete(key);
					const expand = (record: InstalledOfficialPluginRecord) => {
						const resource = cached.get(record.resourceId!);
						if (!resource) return record;
						const { id: _id, pluginId: _pluginId, ...body } = resource;
						return { ...record, ...body };
					};
					state.records = state.records.map(expand);
					if (state.prepared) state.prepared.records = state.prepared.records.map(expand);
					return state;
				}
			}
			return database.transaction('r', [database.pluginData, database.pluginResources], async () =>
				hydrate(await readMetadata(), cached, options?.reuseResources ?? false)
			);
		},
		async transaction(change, options) {
			if (options?.deletePluginData?.includes(OFFICIAL_PLUGINS_PLUGIN_ID)) {
				throw new Error('Cannot delete host plugin installation data');
			}
			const assets = new Map(cached);
			const result = await database.transaction(
				'rw',
				[database.pluginData, database.pluginBinary, database.pluginResources, database.images],
				async () => {
					const state = await hydrate(await readMetadata(), assets);
					const previous = new Set(allRecords(state).map((record) => record.resourceId!));
					const previousImages = new Set(
						allRecords(state).flatMap((record) =>
							record.wallpaperAssetId ? [record.wallpaperAssetId] : []
						)
					);
					change(state);
					copyInstallationRecords(state);
					for (const record of allRecords(state)) {
						if (record.wallpaperBlob) {
							if (!record.wallpaperAssetId) throw new Error('Missing wallpaper asset identity');
							await database.images.put({
								id: record.wallpaperAssetId,
								blob: record.wallpaperBlob
							});
						}
						delete record.wallpaperBlob;
						if (hasInlineResources(record) || !record.resourceId) {
							const existing = record.resourceId
								? (assets.get(record.resourceId) ??
									(await database.pluginResources.get(record.resourceId)))
								: undefined;
							if (!existing || !resourceMatchesRecord(existing, record)) {
								const resource = createResourceRow(record);
								await database.pluginResources.put(resource);
								assets.set(resource.id, resource);
								record.resourceId = resource.id;
							}
						}
						for (const field of resourceFields) delete record[field];
					}
					const retained = new Set(allRecords(state).map((record) => record.resourceId!));
					const obsolete = [...previous].filter((key) => !retained.has(key));
					await database.pluginResources.bulkDelete(obsolete);
					for (const key of assets.keys()) if (!retained.has(key)) assets.delete(key);
					const retainedImages = new Set(
						allRecords(state).flatMap((record) =>
							record.wallpaperAssetId ? [record.wallpaperAssetId] : []
						)
					);
					const imageIds = await database.images.toCollection().primaryKeys();
					const obsoleteImages = imageIds.filter(
						(key) =>
							key !== CUSTOM_WALLPAPER_KEY &&
							!retainedImages.has(key) &&
							(previousImages.has(key) || key.startsWith('theme:'))
					);
					if (obsoleteImages.length) await database.images.bulkDelete(obsoleteImages);
					await database.pluginData.put({
						id,
						pluginId: OFFICIAL_PLUGINS_PLUGIN_ID,
						key: INSTALLED_STORAGE_KEY,
						valueJson: JSON.stringify(state),
						updatedAt: Date.now()
					});
					for (const pluginId of options?.deletePluginData ?? []) {
						await database.pluginData.where('pluginId').equals(pluginId).delete();
						await database.pluginBinary.where('pluginId').equals(pluginId).delete();
					}
					return hydrate(state, assets);
				}
			);
			cached.clear();
			for (const [key, value] of assets) cached.set(key, value);
			return result;
		}
	};
}

export interface AppDataResetPolicy {
	profileId: string;
	preinstallIds: readonly string[];
	hostVersion: string;
	hostBuildId: string;
}

function assertInstallationResetAllowed(
	state: PluginInstallationState,
	policy: AppDataResetPolicy
): void {
	if (
		state.generation !== policy.hostBuildId ||
		(state.prepared && isPreparationActive(state.prepared))
	) {
		throw new Error('Application update in progress; reload before clearing data');
	}
}

/** One transaction owns both installation preservation and deletion of user data. */
export async function clearUserDataKeepingPreinstalls(
	database: ChronosDB,
	policy: AppDataResetPolicy
): Promise<void> {
	const repository = createPluginInstallationRepository(database);
	await database.transaction(
		'rw',
		[
			database.timetables,
			database.courses,
			database.pluginData,
			database.pluginBinary,
			database.pluginResources,
			database.images
		],
		async () => {
			await repository.transaction((state) => {
				assertInstallationResetAllowed(state, policy);
				state.records = state.records.filter(
					(record) =>
						policy.preinstallIds.includes(record.manifest.id) &&
						record.origin.kind === 'profile' &&
						record.origin.profileId === policy.profileId &&
						record.manifest.version === policy.hostVersion
				);
				state.revision++;
				for (const record of state.records) record.revision = state.revision;
				state.removed = [];
				delete state.removalRevisions;
				state.seeded = false;
				delete state.prepared;
			});
			const state = await repository.read();
			const retainedImages = new Set(
				state.records.flatMap((record) =>
					record.wallpaperAssetId ? [record.wallpaperAssetId] : []
				)
			);
			const installationId = `${OFFICIAL_PLUGINS_PLUGIN_ID}:${INSTALLED_STORAGE_KEY}`;
			await database.timetables.clear();
			await database.courses.clear();
			await database.pluginData.bulkDelete(
				(await database.pluginData.toCollection().primaryKeys()).filter(
					(id) => id !== installationId
				)
			);
			await database.pluginBinary.clear();
			await database.images.bulkDelete(
				(await database.images.toCollection().primaryKeys()).filter((id) => !retainedImages.has(id))
			);
		}
	);
}
