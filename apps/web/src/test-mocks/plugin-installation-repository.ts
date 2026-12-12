import { CUSTOM_WALLPAPER_KEY, type ImageRepository } from '#lib/storage/image-repository.ts';
import type { ChronosEngine } from '@chronos/core';
import {
	INSTALLED_STORAGE_KEY,
	OFFICIAL_PLUGINS_PLUGIN_ID
} from '#lib/services/official-plugins/official-plugin-types.ts';
import {
	OfficialPluginInstalledStore,
	parseInstallationState,
	type PluginInstallationRepository,
	type PluginInstallationState
} from '#lib/services/official-plugins/installed-store.ts';

const queues = new WeakMap<object, Promise<unknown>>();

export function createMemoryInstallationRepository(
	engine: ChronosEngine,
	images?: Pick<ImageRepository, 'put' | 'delete'>
): PluginInstallationRepository {
	const read = async () =>
		structuredClone(
			parseInstallationState(
				await engine.storage.getPluginData(OFFICIAL_PLUGINS_PLUGIN_ID, INSTALLED_STORAGE_KEY)
			)
		);
	return {
		read,
		transaction(change, options) {
			if (options?.deletePluginData?.includes(OFFICIAL_PLUGINS_PLUGIN_ID)) {
				return Promise.reject(new Error('Cannot delete host plugin installation data'));
			}
			const operation = (queues.get(engine.storage) ?? Promise.resolve())
				.catch(() => {})
				.then(async () => {
					const state = await read();
					const allRecords = (value: PluginInstallationState) => [
						...value.records,
						...(value.prepared?.records ?? [])
					];
					const previousImages = new Set(
						allRecords(state).flatMap((record) =>
							record.wallpaperAssetId ? [record.wallpaperAssetId] : []
						)
					);
					change(state);
					state.records = state.records.map((record) => ({ ...record }));
					if (state.prepared) {
						state.prepared = {
							...state.prepared,
							records: state.prepared.records.map((record) => ({ ...record }))
						};
					}
					const staged: string[] = [];
					try {
						for (const record of allRecords(state)) {
							if (record.wallpaperBlob) {
								if (!images || !record.wallpaperAssetId) {
									throw new Error('Host image storage is required for wallpaper installation');
								}
								await images.put(record.wallpaperAssetId, record.wallpaperBlob);
								staged.push(record.wallpaperAssetId);
							}
							delete record.wallpaperBlob;
						}
						await engine.storage.setPluginData(
							OFFICIAL_PLUGINS_PLUGIN_ID,
							INSTALLED_STORAGE_KEY,
							state
						);
						for (const pluginId of options?.deletePluginData ?? []) {
							await engine.storage.clearPluginData?.(pluginId);
						}
					} catch (error) {
						await Promise.all(staged.map((id) => images!.delete(id).catch(console.error)));
						throw error;
					}
					const retained = new Set(allRecords(state).map((record) => record.wallpaperAssetId));
					if (images) {
						await Promise.all(
							[...previousImages]
								.filter((id) => id !== CUSTOM_WALLPAPER_KEY && !retained.has(id))
								.map((id) => images.delete(id).catch(console.error))
						);
					}
					return state;
				});
			queues.set(engine.storage, operation);
			return operation;
		}
	};
}

export function createTestInstalledStore(
	engine: ChronosEngine,
	images?: Pick<ImageRepository, 'put' | 'delete'>
): OfficialPluginInstalledStore {
	return new OfficialPluginInstalledStore(createMemoryInstallationRepository(engine, images), {
		broadcast: false
	});
}
