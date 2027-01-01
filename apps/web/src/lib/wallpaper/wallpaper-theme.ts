const MAX_EDGE = 128;
const PREBLUR_MAX_EDGE = 360;
const PREBLUR_RADIUS_PX = 16;

export interface DecodedWallpaperBitmap {
	pixels: Uint8ClampedArray;
	width: number;
	height: number;
}

export async function readWallpaperBitmap(
	uri: string,
	signal?: AbortSignal
): Promise<DecodedWallpaperBitmap> {
	signal?.throwIfAborted();
	const image = new Image();
	image.src = uri;
	await image.decode();
	signal?.throwIfAborted();
	const naturalWidth = image.naturalWidth || image.width;
	const naturalHeight = image.naturalHeight || image.height;
	const scale = Math.min(1, MAX_EDGE / Math.max(naturalWidth, naturalHeight, 1));
	const width = Math.max(1, Math.round(naturalWidth * scale));
	const height = Math.max(1, Math.round(naturalHeight * scale));
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Could not get canvas context');
	context.drawImage(image, 0, 0, width, height);
	signal?.throwIfAborted();
	return {
		pixels: context.getImageData(0, 0, width, height).data,
		width,
		height
	};
}

export function createWallpaperBitmapReader() {
	let cachedUri: string | null = null;
	let cachedBitmap: DecodedWallpaperBitmap | null = null;
	let inFlightUri: string | null = null;
	let inFlightPromise: Promise<DecodedWallpaperBitmap> | null = null;
	let generation = 0;

	return async (uri: string, signal?: AbortSignal): Promise<DecodedWallpaperBitmap> => {
		signal?.throwIfAborted();
		if (uri === cachedUri && cachedBitmap) {
			return cachedBitmap;
		}

		if (uri === inFlightUri && inFlightPromise) {
			const res = await inFlightPromise;
			signal?.throwIfAborted();
			return res;
		}

		const request = ++generation;
		inFlightUri = uri;
		// The decode is shared; each caller owns only its own cancellation.
		const promise = readWallpaperBitmap(uri);
		inFlightPromise = promise;

		try {
			const bitmap = await promise;
			if (request === generation) {
				cachedUri = uri;
				cachedBitmap = bitmap;
			}
			signal?.throwIfAborted();
			return bitmap;
		} finally {
			if (inFlightPromise === promise) {
				inFlightUri = null;
				inFlightPromise = null;
			}
		}
	};
}

export const getWallpaperBitmap = createWallpaperBitmapReader();

/** Host-owned image decoding only. Color policy belongs to the active theme. */
export function createWallpaperPixelReader() {
	return async (uri: string, signal: AbortSignal): Promise<Uint8ClampedArray> => {
		const bitmap = await getWallpaperBitmap(uri, signal);
		// A plugin may mutate or transfer its buffer. Keep the shared host samples intact.
		return bitmap.pixels.slice();
	};
}

/** Reproduce the centered, overscanned cover layer before downsampling the blur. */
export async function getPreblurredWallpaperUri(
	image: HTMLImageElement,
	width: number,
	height: number,
	signal: AbortSignal
): Promise<string | null> {
	if (!image.complete) await image.decode();
	if (signal.aborted || !image.naturalWidth || !image.naturalHeight) return null;

	const scale = Math.min(1, PREBLUR_MAX_EDGE / Math.max(width, height));
	const pad = Math.ceil(24 * scale);
	const output = document.createElement('canvas');
	output.width = Math.max(1, Math.round(width * scale));
	output.height = Math.max(1, Math.round(height * scale));
	const source = document.createElement('canvas');
	source.width = output.width + 2 * pad;
	source.height = output.height + 2 * pad;
	const ctx = source.getContext('2d');
	const out = output.getContext('2d');
	if (!ctx || !out || typeof out.filter !== 'string') return null;
	const cover = Math.max(source.width / image.naturalWidth, source.height / image.naturalHeight);
	const drawWidth = image.naturalWidth * cover;
	const drawHeight = image.naturalHeight * cover;
	ctx.drawImage(
		image,
		(source.width - drawWidth) / 2,
		(source.height - drawHeight) / 2,
		drawWidth,
		drawHeight
	);
	out.filter = `blur(${PREBLUR_RADIUS_PX * scale}px)`;
	if (out.filter === 'none') return null;
	out.drawImage(source, -pad, -pad);
	const blob = await new Promise<Blob | null>((resolve) => output.toBlob(resolve, 'image/png'));
	if (!blob || signal.aborted) return null;
	const url = URL.createObjectURL(blob);
	// Publish only a decoded URL. The caller owns it for the lifetime of this viewport.
	const baked = new Image();
	baked.src = url;
	try {
		await baked.decode();
	} catch (error) {
		URL.revokeObjectURL(url);
		throw error;
	}
	if (signal.aborted) {
		URL.revokeObjectURL(url);
		return null;
	}
	return url;
}
