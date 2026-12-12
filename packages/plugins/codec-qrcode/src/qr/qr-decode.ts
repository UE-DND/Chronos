/** QR Code image decoder leveraging PNG tEXt metadata and standard Web BarcodeDetector API. */

const CHRONOS_QR_PNG_KEYWORD = 'chronos-qr';
const textDecoder = new TextDecoder();

export function extractChronosQrFromPng(bytes: Uint8Array): string | null {
	if (
		bytes.length < 8 ||
		bytes[0] !== 0x89 ||
		bytes[1] !== 0x50 ||
		bytes[2] !== 0x4e ||
		bytes[3] !== 0x47
	)
		return null;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	let offset = 8;
	while (offset + 12 <= bytes.length) {
		const length = view.getUint32(offset, false);
		const type = textDecoder.decode(bytes.subarray(offset + 4, offset + 8));
		const dataStart = offset + 8;
		const dataEnd = dataStart + length;
		if (dataEnd > bytes.length) break;
		if (type === 'tEXt') {
			const data = bytes.subarray(dataStart, dataEnd);
			const nullIdx = data.indexOf(0);
			if (nullIdx > 0 && textDecoder.decode(data.subarray(0, nullIdx)) === CHRONOS_QR_PNG_KEYWORD) {
				const text = textDecoder.decode(data.subarray(nullIdx + 1));
				if (text.startsWith('chronos-qr:')) return text;
			}
		}
		offset = dataEnd + 4;
	}
	return null;
}

declare global {
	interface Window {
		BarcodeDetector?: {
			new (options?: { formats: string[] }): {
				detect(
					source: HTMLCanvasElement | ImageBitmapSource
				): Promise<Array<{ rawValue: string; format: string }>>;
			};
			getSupportedFormats?(): Promise<string[]>;
		};
	}
}

type DecodeLabelKey = 'decode.browserOnly' | 'decode.unreadableImage' | 'decode.noQrFound';

export async function decodeQrFromBlob(
	blob: Blob,
	labelFor: (key: DecodeLabelKey) => string
): Promise<string> {
	if (typeof window === 'undefined') throw new Error(labelFor('decode.browserOnly'));
	const bytes = new Uint8Array(await blob.arrayBuffer());
	const fromPng = extractChronosQrFromPng(bytes);
	if (fromPng) return fromPng;
	const match = /chronos-qr:[A-Za-z0-9+/=:_-]+/.exec(textDecoder.decode(bytes));
	if (match) return match[0];

	const url = URL.createObjectURL(blob);
	try {
		const img = new Image();
		await new Promise<void>((resolve, reject) => {
			img.onload = () => resolve();
			img.onerror = () => reject(new Error(labelFor('decode.unreadableImage')));
			img.src = url;
		});
		const canvas = document.createElement('canvas');
		canvas.width = img.naturalWidth || img.width || 512;
		canvas.height = img.naturalHeight || img.height || 512;
		canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);

		if (window.BarcodeDetector) {
			try {
				const barcodes = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(canvas);
				if (barcodes[0]?.rawValue) return barcodes[0].rawValue;
			} catch (e) {
				console.warn('[BarcodeDetector] detect failed on canvas:', e);
			}
		}
	} finally {
		URL.revokeObjectURL(url);
	}
	throw new Error(labelFor('decode.noQrFound'));
}
