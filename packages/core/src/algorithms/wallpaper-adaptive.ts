export interface NormalizedRect {
	/** X start fraction [0, 1] */
	x: number;
	/** Y start fraction [0, 1] */
	y: number;
	/** Width fraction [0, 1] */
	width: number;
	/** Height fraction [0, 1] */
	height: number;
}

export type AdaptiveTextTone = 'dark' | 'light' | 'dark-outline' | 'light-outline';

const linearChannel = (c: number): number =>
	c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const contrastRatio = (a: number, b: number): number =>
	(Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const DARK_TEXT_LUMINANCE =
	0.2126 * linearChannel(15 / 255) +
	0.7152 * linearChannel(23 / 255) +
	0.0722 * linearChannel(42 / 255);
const MIN_TEXT_CONTRAST = 4.5;

function pixelLuminance(
	pixels: Uint8ClampedArray | Uint8Array,
	index: number,
	base: number
): number {
	const alpha = pixels[index + 3] / 255;
	const ch = (offset: number) =>
		linearChannel((pixels[index + offset] * alpha + base * (1 - alpha)) / 255);
	return 0.2126 * ch(0) + 0.7152 * ch(1) + 0.0722 * ch(2);
}

/** Decode luminance once for a wallpaper that will be sampled on every scroll frame. */
export function createAdaptiveTextToneSelector(
	pixels: Uint8ClampedArray | Uint8Array,
	imageWidth: number,
	imageHeight: number,
	isDark = false
): (
	viewportRect: NormalizedRect,
	viewportWidth: number,
	viewportHeight: number
) => AdaptiveTextTone {
	if (imageWidth <= 0 || imageHeight <= 0 || pixels.length < imageWidth * imageHeight * 4) {
		const fallback: AdaptiveTextTone = isDark ? 'light-outline' : 'dark-outline';
		return () => fallback;
	}
	const luminances = new Float64Array(imageWidth * imageHeight);
	const base = isDark ? 0 : 255;
	for (let i = 0; i < luminances.length; i += 1)
		luminances[i] = pixelLuminance(pixels, i * 4, base);
	return (rect, width, height) =>
		selectAdaptiveTextTone(
			pixels,
			imageWidth,
			imageHeight,
			rect,
			width,
			height,
			isDark,
			luminances
		);
}

/** Selects a foreground for the pixels directly behind one text element. */
export function selectAdaptiveTextTone(
	pixels: Uint8ClampedArray | Uint8Array,
	imageWidth: number,
	imageHeight: number,
	viewportRect: NormalizedRect,
	viewportWidth: number,
	viewportHeight: number,
	isDark = false,
	luminances?: Float64Array
): AdaptiveTextTone {
	if (
		imageWidth <= 0 ||
		imageHeight <= 0 ||
		viewportWidth <= 0 ||
		viewportHeight <= 0 ||
		pixels.length < imageWidth * imageHeight * 4
	) {
		return isDark ? 'light-outline' : 'dark-outline';
	}

	const rect = mapViewportRectToCoverImageRect(
		viewportRect,
		viewportWidth,
		viewportHeight,
		imageWidth,
		imageHeight
	);
	const startX = Math.max(0, Math.min(imageWidth - 1, Math.floor(rect.x * imageWidth)));
	const endX = Math.max(
		startX + 1,
		Math.min(imageWidth, Math.ceil((rect.x + rect.width) * imageWidth))
	);
	const startY = Math.max(0, Math.min(imageHeight - 1, Math.floor(rect.y * imageHeight)));
	const endY = Math.max(
		startY + 1,
		Math.min(imageHeight, Math.ceil((rect.y + rect.height) * imageHeight))
	);
	const base = isDark ? 0 : 255;
	let darkContrast = Number.POSITIVE_INFINITY;
	let lightContrast = Number.POSITIVE_INFINITY;
	let totalLuminance = 0;
	let sampleCount = 0;

	for (let y = startY; y < endY; y += 1) {
		for (let x = startX; x < endX; x += 1) {
			const idx = y * imageWidth + x;
			const lum = luminances?.[idx] ?? pixelLuminance(pixels, idx * 4, base);
			darkContrast = Math.min(darkContrast, contrastRatio(DARK_TEXT_LUMINANCE, lum));
			lightContrast = Math.min(lightContrast, contrastRatio(1, lum));
			totalLuminance += lum;
			sampleCount += 1;
		}
	}

	if (darkContrast >= MIN_TEXT_CONTRAST && darkContrast >= lightContrast) return 'dark';
	if (lightContrast >= MIN_TEXT_CONTRAST) return 'light';
	return totalLuminance / sampleCount >= 0.2 ? 'dark-outline' : 'light-outline';
}

const mapCoverAxis = (
	pos: number,
	size: number,
	viewportSize: number,
	scaledSize: number
): [number, number] => {
	const offset = (scaledSize - viewportSize) / 2;
	const start = Math.max(0, Math.min(1, (pos * viewportSize + offset) / scaledSize));
	const end = Math.max(start, Math.min(1, ((pos + size) * viewportSize + offset) / scaledSize));
	return [start, end - start];
};

/**
 * Maps a normalized rectangle from viewport coordinate space ([0, 1] relative to viewport dimensions)
 * into normalized image coordinate space ([0, 1] relative to natural image dimensions),
 * simulating CSS `object-fit: cover; object-position: center;`.
 */
export function mapViewportRectToCoverImageRect(
	viewportRect: NormalizedRect,
	viewportWidth: number,
	viewportHeight: number,
	imageWidth: number,
	imageHeight: number
): NormalizedRect {
	if (viewportWidth <= 0 || viewportHeight <= 0 || imageWidth <= 0 || imageHeight <= 0) {
		return { ...viewportRect };
	}
	const scale = Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight);
	const [x, width] = mapCoverAxis(
		viewportRect.x,
		viewportRect.width,
		viewportWidth,
		imageWidth * scale
	);
	const [y, height] = mapCoverAxis(
		viewportRect.y,
		viewportRect.height,
		viewportHeight,
		imageHeight * scale
	);
	return { x, y, width, height };
}
