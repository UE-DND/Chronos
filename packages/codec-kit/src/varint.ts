const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function writeVarint(value: number, target: number[]): void {
	if (value < 0) {
		throw new RangeError('varint value must be non-negative');
	}
	let remaining = value;
	do {
		let byte = remaining & 0x7f;
		remaining >>>= 7;
		if (remaining > 0) byte |= 0x80;
		target.push(byte);
	} while (remaining > 0);
}

export function writeStringEntries(strings: readonly string[], target: number[]): void {
	for (const text of strings) {
		const encoded = encoder.encode(text);
		writeVarint(encoded.length, target);
		for (const byte of encoded) target.push(byte);
	}
}

export function readStringEntries(
	bytes: Uint8Array,
	offset: number,
	count: number
): { strings: string[]; nextOffset: number } {
	const reader = new VarintReader(bytes);
	reader.position = offset;
	const strings: string[] = [];
	for (let i = 0; i < count; i += 1) {
		const length = reader.read();
		const start = reader.position;
		const slice = bytes.subarray(start, start + length);
		if (slice.length !== length) throw new RangeError('truncated string entry');
		strings.push(decoder.decode(slice));
		reader.position = start + length;
	}
	return { strings, nextOffset: reader.position };
}

export class VarintReader {
	private offset = 0;

	constructor(private readonly bytes: Uint8Array) {}

	read(): number {
		let result = 0;
		let shift = 0;
		while (this.offset < this.bytes.length) {
			const byte = this.bytes[this.offset++];
			result |= (byte & 0x7f) << shift;
			if ((byte & 0x80) === 0) return result;
			shift += 7;
			if (shift > 35) throw new RangeError('varint overflow');
		}
		throw new RangeError('unexpected end of varint');
	}

	get position(): number {
		return this.offset;
	}

	set position(value: number) {
		this.offset = value;
	}
}
