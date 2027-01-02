import type { PluginTextAssets } from '#lib/services/official-plugins/official-plugin-types.ts';
import { storageNamespace } from './storage-namespace';
import Dexie, { type Table } from 'dexie';

export interface TimetableRow {
	id: string;
	name: string;
	createdAt: number;
	updatedAt: number;
	configJson: string;
}

export interface CourseRow {
	id: string;
	timetableId: string;
	name: string;
	teacher: string;
	location: string;
	dayOfWeek: number;
	startPeriod: number;
	endPeriod: number;
	weeksCsv: string;
	remark: string;
}

interface PluginRow {
	id: string;
	pluginId: string;
	key: string;
	updatedAt: number;
}

export interface PluginDataRow extends PluginRow {
	valueJson: string;
}

export interface PluginBinaryRow extends PluginRow {
	mimeType: string;
	bytes: ArrayBuffer;
}

/** Immutable executable and static plugin resources, referenced by installation metadata. */
export interface PluginResourceRow extends Partial<PluginTextAssets> {
	id: string;
	pluginId: string;
}

export interface ImageRow {
	id: string;
	blob: Blob;
	/** Changes on every write. Repeated reads of one save keep the same value. */
	revision?: string;
}

export class ChronosDB extends Dexie {
	timetables!: Table<TimetableRow, string>;
	courses!: Table<CourseRow, string>;
	pluginData!: Table<PluginDataRow, string>;
	pluginBinary!: Table<PluginBinaryRow, string>;
	pluginResources!: Table<PluginResourceRow, string>;
	images!: Table<ImageRow, string>;

	constructor(name = storageNamespace.databaseName) {
		super(name);
		this.version(1).stores({
			timetables: 'id, updatedAt',
			courses: 'id, timetableId, [timetableId+dayOfWeek]',
			pluginData: 'id, pluginId, key, updatedAt',
			pluginBinary: 'id, pluginId, key, updatedAt',
			pluginResources: 'id, pluginId',
			images: 'id'
		});
	}
}

export const db = new ChronosDB();

const utf8Encoder = new TextEncoder();
export function estimateJsonRowsBytes(rows: readonly unknown[]): number {
	let total = 0;
	for (const row of rows) total += utf8Encoder.encode(JSON.stringify(row)).length;
	return total;
}
