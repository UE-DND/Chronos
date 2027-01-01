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

const DARK_TEXT_LUMINANCE =
	0.2126 * linearChannel(15 / 255) +
	0.7152 * linearChannel(23 / 255) +
	0.0722 * linearChannel(42 / 255);
const MIN_TEXT_CONTRAST = 4.5;
/**
 * Exact luminance cutoffs derived from WCAG contrast ratio monotonicity:
 * - Dark text achieves >= 4.5 contrast iff every pixel has lum >= DARK_PASS_MIN_LUM.
 * - Light text achieves >= 4.5 contrast iff every pixel has lum <= LIGHT_PASS_MAX_LUM.
 */
const DARK_PASS_MIN_LUM = MIN_TEXT_CONTRAST * (DARK_TEXT_LUMINANCE + 0.05) - 0.05;
const LIGHT_PASS_MAX_LUM = 1.05 / MIN_TEXT_CONTRAST - 0.05;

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

function decideToneFromExtrema(minLum: number, maxLum: number, meanLum: number): AdaptiveTextTone {
	const darkContrast =
		minLum >= DARK_TEXT_LUMINANCE
			? (minLum + 0.05) / (DARK_TEXT_LUMINANCE + 0.05)
			: maxLum <= DARK_TEXT_LUMINANCE
				? (DARK_TEXT_LUMINANCE + 0.05) / (maxLum + 0.05)
				: 1;
	const lightContrast = 1.05 / (maxLum + 0.05);
	if (darkContrast >= MIN_TEXT_CONTRAST && darkContrast >= lightContrast) return 'dark';
	if (lightContrast >= MIN_TEXT_CONTRAST) return 'light';
	return meanLum >= 0.2 ? 'dark-outline' : 'light-outline';
}

/** The two contrast pass ranges are disjoint. Count failures for each
 * foreground, so even a large rectangle needs only four corners per table. */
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

	const stride = imageWidth + 1;
	const size = stride * (imageHeight + 1);
	const sums = new Float64Array(size);
	const darkFailures = new Uint32Array(size);
	const lightFailures = new Uint32Array(size);
	const base = isDark ? 0 : 255;
	for (let y = 0; y < imageHeight; y++) {
		let sum = 0;
		let dark = 0;
		let light = 0;
		for (let x = 0; x < imageWidth; x++) {
			const lum = pixelLuminance(pixels, (y * imageWidth + x) * 4, base);
			sum += lum;
			if (lum < DARK_PASS_MIN_LUM) dark++;
			if (lum > LIGHT_PASS_MAX_LUM) light++;
			const i = (y + 1) * stride + x + 1;
			sums[i] = sums[i - stride] + sum;
			darkFailures[i] = darkFailures[i - stride] + dark;
			lightFailures[i] = lightFailures[i - stride] + light;
		}
	}

	return (viewportRect, viewportWidth, viewportHeight) => {
		if (viewportWidth <= 0 || viewportHeight <= 0) {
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

		const top = startY * stride;
		const bottom = endY * stride;
		const area = (table: Uint32Array | Float64Array) =>
			table[bottom + endX] - table[top + endX] - table[bottom + startX] + table[top + startX];
		if (area(darkFailures) === 0) return 'dark';
		if (area(lightFailures) === 0) return 'light';
		const count = (endX - startX) * (endY - startY);
		const sum = area(sums);
		// Near the decision boundary, preserve the reference's row-major rounding.
		if (Math.abs(sum - 0.2 * count) <= Number.EPSILON * size * (imageWidth + imageHeight + count)) {
			return selectAdaptiveTextTone(
				pixels,
				imageWidth,
				imageHeight,
				viewportRect,
				viewportWidth,
				viewportHeight,
				isDark
			);
		}
		return sum / count >= 0.2 ? 'dark-outline' : 'light-outline';
	};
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
	let minLum = Number.POSITIVE_INFINITY;
	let maxLum = Number.NEGATIVE_INFINITY;
	let totalLuminance = 0;
	let sampleCount = 0;

	for (let y = startY; y < endY; y += 1) {
		const rowOffset = y * imageWidth;
		for (let x = startX; x < endX; x += 1) {
			const idx = rowOffset + x;
			const lum = luminances?.[idx] ?? pixelLuminance(pixels, idx * 4, base);
			if (lum < minLum) minLum = lum;
			if (lum > maxLum) maxLum = lum;
			totalLuminance += lum;
			sampleCount += 1;
		}
	}

	return decideToneFromExtrema(minLum, maxLum, totalLuminance / sampleCount);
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
