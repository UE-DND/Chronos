import { isPluginBinaryValue } from '@chronos/core';
import { estimateJsonRowsBytes, type ChronosDB, type PluginBinaryRow } from '#lib/storage/db.ts';

const DEFAULT_MIME = 'application/octet-stream';

async function preparePluginBinaryRow(
	pluginId: string,
	key: string,
	value: Blob | Uint8Array
): Promise<PluginBinaryRow> {
	const bytes =
		value instanceof Uint8Array
			? (value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength) as ArrayBuffer)
			: await value.arrayBuffer();
	return {
		id: `${pluginId}:${key}`,
		pluginId,
		key,
		mimeType: value instanceof Blob && value.type ? value.type : DEFAULT_MIME,
		bytes,
		updatedAt: Date.now()
	};
}

/**
 * Unified plugin KV: JSON in `pluginData`, raw bytes in `pluginBinary`.
 * Binary writes accept `Blob | Uint8Array`; reads always return `Blob`.
 */
export class PluginKvRepository {
	constructor(private database: ChronosDB) {}

	private get tables() {
		return [this.database.pluginData, this.database.pluginBinary] as const;
	}

	private async readJson<T>(id: string): Promise<T | null> {
		const row = await this.database.pluginData.get(id);
		if (!row) return null;
		if (typeof row.valueJson !== 'string') throw new TypeError('Invalid stored plugin JSON');
		return JSON.parse(row.valueJson) as T;
	}

	private async writeJson<T>(pluginId: string, key: string, value: T): Promise<void> {
		await this.database.pluginData.put({
			id: `${pluginId}:${key}`,
			pluginId,
			key,
			valueJson: JSON.stringify(value),
			updatedAt: Date.now()
		});
	}

	async get<T>(pluginId: string, key: string): Promise<T | null> {
		const id = `${pluginId}:${key}`;
		return this.database.transaction('r', this.tables, async () => {
			const binary = await this.database.pluginBinary.get(id);
			if (binary) {
				if (!(binary.bytes instanceof ArrayBuffer)) {
					throw new TypeError('Invalid stored plugin bytes');
				}
				return new Blob([binary.bytes], { type: binary.mimeType || DEFAULT_MIME }) as T;
			}
			return this.readJson<T>(id);
		});
	}

	async set<T>(
		pluginId: string,
		key: string,
		value: T,
		guard?: () => Promise<void>
	): Promise<void> {
		const id = `${pluginId}:${key}`;
		// Convert Blob bytes before entering an IndexedDB transaction.
		const row = isPluginBinaryValue(value)
			? await preparePluginBinaryRow(pluginId, key, value)
			: null;
		await this.database.transaction('rw', this.tables, async () => {
			await guard?.();
			if (row) {
				await this.database.pluginData.delete(id);
				await this.database.pluginBinary.put(row);
			} else {
				await this.database.pluginBinary.delete(id);
				await this.writeJson(pluginId, key, value);
			}
		});
	}

	async delete(pluginId: string, key: string): Promise<void> {
		const id = `${pluginId}:${key}`;
		await this.database.transaction('rw', this.tables, () =>
			Promise.all([this.database.pluginData.delete(id), this.database.pluginBinary.delete(id)])
		);
	}

	async clear(pluginId: string): Promise<void> {
		await this.database.transaction('rw', this.tables, () =>
			Promise.all([
				this.database.pluginData.where('pluginId').equals(pluginId).delete(),
				this.database.pluginBinary.where('pluginId').equals(pluginId).delete()
			])
		);
	}

	async updateJson<T>(pluginId: string, key: string, change: (current: T | null) => T): Promise<T> {
		const id = `${pluginId}:${key}`;
		return this.database.transaction('rw', this.tables, async () => {
			if (await this.database.pluginBinary.get(id)) {
				throw new TypeError('Cannot update binary plugin data as JSON');
			}
			const next = change(await this.readJson<T>(id));
			if (next instanceof Promise || isPluginBinaryValue(next)) {
				throw new TypeError('Plugin JSON change must return synchronous JSON');
			}
			await this.writeJson(pluginId, key, next);
			return JSON.parse(JSON.stringify(next)) as T;
		});
	}

	async clearAll(): Promise<void> {
		await this.database.transaction('rw', this.tables, () =>
			Promise.all([this.database.pluginData.clear(), this.database.pluginBinary.clear()])
		);
	}

	async estimateBytes(): Promise<number> {
		const [jsonRows, binaryRows] = await Promise.all([
			this.database.pluginData.toArray(),
			this.database.pluginBinary.toArray()
		]);
		let total = estimateJsonRowsBytes(jsonRows);
		for (const row of binaryRows) total += row.bytes.byteLength + row.mimeType.length;
		return total;
	}
}
