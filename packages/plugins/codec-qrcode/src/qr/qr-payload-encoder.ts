/** Byte-mode encoding, version selection, and Reed–Solomon interleaving. */
import { ECC_SPECS_L, type VersionEccSpec } from './ecc-specs';
import { rsComputeEcc } from './gf256';

const textEncoder = new TextEncoder();

function getVersionSpec(version: number): VersionEccSpec {
	const spec = ECC_SPECS_L[version - 1];
	if (!spec) throw new Error(`Unsupported QR version: ${version}`);
	return spec;
}

/** Pick the smallest version whose level-L data capacity fits the UTF-8 payload. */
export function selectVersion(dataLen: number): number {
	for (let v = 1; v <= 40; v++) {
		const totalDataBytes = getVersionSpec(v).blocks.reduce(
			(acc, b) => acc + b.count * b.dataCodewords,
			0
		);
		if (dataLen + (v <= 9 ? 2 : 3) <= totalDataBytes) return v;
	}
	throw new Error(
		`Data payload too large for QR Code (length: ${dataLen}, max capacity: 2953 bytes)`
	);
}

/** Byte-mode payload → interleaved codewords (data + Reed–Solomon ECC, level L). */
export function encodePayloadToCodewords(text: string, version: number): Uint8Array {
	const utf8Bytes = textEncoder.encode(text);
	const spec = getVersionSpec(version);
	const totalDataBytes = spec.blocks.reduce((acc, b) => acc + b.count * b.dataCodewords, 0);
	const dataCodewords = new Uint8Array(totalDataBytes);

	// 4-bit mode (0x04) + 8- or 16-bit length + payload bytes, nibble-shifted by 4 bits.
	const len = utf8Bytes.length;
	let pos = 0;
	let carry = 0x04;
	const pushByte = (b: number) => {
		dataCodewords[pos++] = (carry << 4) | (b >> 4);
		carry = b & 0x0f;
	};
	if (version <= 9) {
		pushByte(len);
	} else {
		pushByte(len >> 8);
		pushByte(len & 0xff);
	}
	for (const b of utf8Bytes) pushByte(b);
	if (pos < totalDataBytes) dataCodewords[pos++] = carry << 4;
	for (let i = pos; i < totalDataBytes; i++) dataCodewords[i] = (i - pos) % 2 === 0 ? 0xec : 0x11;

	const dataBlocks: Uint8Array[] = [];
	const eccBlocks: Uint8Array[] = [];
	let offset = 0;
	for (const group of spec.blocks) {
		for (let i = 0; i < group.count; i++) {
			const block = dataCodewords.subarray(offset, offset + group.dataCodewords);
			dataBlocks.push(block);
			eccBlocks.push(rsComputeEcc(block, spec.eccPerBlock));
			offset += group.dataCodewords;
		}
	}

	const finalCodewords: number[] = [];
	const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
	for (let i = 0; i < maxDataLen; i++)
		for (const block of dataBlocks) if (i < block.length) finalCodewords.push(block[i]);
	for (let i = 0; i < spec.eccPerBlock; i++)
		for (const block of eccBlocks) finalCodewords.push(block[i]);
	return Uint8Array.from(finalCodewords);
}
