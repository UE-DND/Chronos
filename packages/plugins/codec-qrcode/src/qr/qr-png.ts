import { crc32, deflate } from '@chronos/codec-kit';
import { generateQrMatrix } from './qr-matrix-layout';

const PNG_SIGNATURE = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const textEncoder = new TextEncoder();

function pngChunk(type: string, data: Uint8Array): Uint8Array {
	const chunk = new Uint8Array(12 + data.length);
	const view = new DataView(chunk.buffer);
	view.setUint32(0, data.length, false);
	chunk.set(textEncoder.encode(type), 4);
	chunk.set(data, 8);
	view.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)), false);
	return chunk;
}

function pngTextChunk(keyword: string, text: string): Uint8Array {
	const k = textEncoder.encode(keyword);
	const v = textEncoder.encode(text);
	const data = new Uint8Array(k.length + 1 + v.length);
	data.set(k, 0);
	data.set(v, k.length + 1);
	return pngChunk('tEXt', data);
}

export interface GenerateQrPngOptions {
	margin?: number;
	size?: number;
}

export async function generateQrPng(
	text: string,
	options: GenerateQrPngOptions = {}
): Promise<Uint8Array> {
	const { margin = 2, size = 512 } = options;
	const matrix = generateQrMatrix(text);
	const moduleCount = matrix.size + margin * 2;
	const scale = Math.max(1, Math.floor(size / moduleCount));
	const width = moduleCount * scale;
	const rowSize = 1 + width * 4;
	const raw = new Uint8Array(width * rowSize);

	for (let y = 0; y < width; y++) {
		const moduleRow = Math.floor(y / scale) - margin;
		const rowStart = y * rowSize;
		for (let x = 0; x < width; x++) {
			const moduleCol = Math.floor(x / scale) - margin;
			const dark =
				moduleRow >= 0 &&
				moduleRow < matrix.size &&
				moduleCol >= 0 &&
				moduleCol < matrix.size &&
				matrix.modules[moduleRow][moduleCol];
			const offset = rowStart + 1 + x * 4;
			const v = dark ? 0 : 255;
			raw[offset] = raw[offset + 1] = raw[offset + 2] = v;
			raw[offset + 3] = 255;
		}
	}

	const ihdr = new Uint8Array(13);
	const ihdrView = new DataView(ihdr.buffer);
	ihdrView.setUint32(0, width, false);
	ihdrView.setUint32(4, width, false);
	ihdr[8] = 8;
	ihdr[9] = 6;

	const parts = [
		PNG_SIGNATURE,
		pngChunk('IHDR', ihdr),
		pngChunk('IDAT', await deflate(raw)),
		pngTextChunk('chronos-qr', text),
		pngChunk('IEND', new Uint8Array(0))
	];
	const png = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0));
	let offset = 0;
	for (const part of parts) {
		png.set(part, offset);
		offset += part.length;
	}
	return png;
}
