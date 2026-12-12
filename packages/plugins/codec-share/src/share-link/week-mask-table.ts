import { bitmaskToWeeks, weeksToBitmask } from '@chronos/codec-kit';

const WEEK_MASK_RANGE_FLAG = 0x80;
const MAX_MASK_ENTRIES = 255;

function encodeWeekMaskEntry(weeks: readonly number[]): number[] {
	if (weeks.length === 0) return [];
	const sorted = [...weeks].sort((a, b) => a - b);
	const start = sorted[0];
	const end = sorted[sorted.length - 1];
	if (
		sorted.every((w, i) => i === 0 || w === sorted[i - 1] + 1) &&
		start >= 1 &&
		start <= 127 &&
		end <= 255
	) {
		return [WEEK_MASK_RANGE_FLAG | start, end];
	}
	const mask = weeksToBitmask(sorted);
	return [mask & 0xff, (mask >>> 8) & 0xff, (mask >>> 16) & 0xff, (mask >>> 24) & 0xff];
}

function decodeWeekMaskEntry(entry: Uint8Array | number[]): number[] {
	if (entry.length === 2 && (entry[0] & WEEK_MASK_RANGE_FLAG) !== 0) {
		const start = entry[0] & 0x7f;
		const end = entry[1];
		return end >= start ? Array.from({ length: end - start + 1 }, (_, i) => start + i) : [];
	}
	if (entry.length === 4) {
		return bitmaskToWeeks((entry[0] | (entry[1] << 8) | (entry[2] << 16) | (entry[3] << 24)) >>> 0);
	}
	return [];
}

export class WeekMaskTable {
	readonly entries: Array<Uint8Array | number[]> = [];
	private readonly indexOf = new Map<string, number>();

	intern(weeks: readonly number[]): number {
		const encoded = encodeWeekMaskEntry(weeks);
		const key = encoded.join(',');
		const existing = this.indexOf.get(key);
		if (existing !== undefined) return existing;
		if (this.entries.length >= MAX_MASK_ENTRIES) throw new Error('week mask table overflow');
		const index = this.entries.length;
		this.entries.push(encoded);
		this.indexOf.set(key, index);
		return index;
	}

	write(target: number[]): void {
		target.push(this.entries.length);
		for (const entry of this.entries) target.push(entry.length, ...entry);
	}

	static read(bytes: Uint8Array, offset: number): { table: WeekMaskTable; nextOffset: number } {
		const count = bytes[offset];
		if (count === undefined) throw new Error('truncated week mask table');
		const table = new WeekMaskTable();
		let cursor = offset + 1;
		for (let i = 0; i < count; i += 1) {
			const len = bytes[cursor++];
			if (len === undefined || cursor + len > bytes.length)
				throw new Error('truncated week mask entry');
			const slice = bytes.subarray(cursor, cursor + len);
			table.entries.push(slice);
			table.indexOf.set(slice.join(','), i);
			cursor += len;
		}
		return { table, nextOffset: cursor };
	}

	decode(index: number): number[] {
		const entry = this.entries[index];
		return entry ? decodeWeekMaskEntry(entry) : [];
	}
}
