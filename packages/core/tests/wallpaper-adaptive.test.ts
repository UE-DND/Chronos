import { describe, it, expect } from 'vite-plus/test';
import {
	createAdaptiveTextToneSelector,
	mapViewportRectToCoverImageRect,
	selectAdaptiveTextTone
} from '../src/index';

describe('wallpaper cover mapping', () => {
	it('maps the visible center crop of a landscape image', () => {
		const mapped = mapViewportRectToCoverImageRect(
			{ x: 0, y: 0, width: 1, height: 1 },
			500,
			1000,
			2000,
			1000
		);
		expect(mapped).toEqual({ x: 0.375, y: 0, width: 0.25, height: 1 });
	});
});

describe('adaptive text over wallpaper', () => {
	function pixels(values: number[]): Uint8ClampedArray {
		return new Uint8ClampedArray(values.flatMap((value) => [value, value, value, 255]));
	}

	it('selects opaque dark text on a light local background and light text on a dark one', () => {
		const image = pixels([255, 0]);
		expect(selectAdaptiveTextTone(image, 2, 1, { x: 0, y: 0, width: 0.5, height: 1 }, 2, 1)).toBe(
			'dark'
		);
		expect(selectAdaptiveTextTone(image, 2, 1, { x: 0.5, y: 0, width: 0.5, height: 1 }, 2, 1)).toBe(
			'light'
		);
	});

	it('adds a glyph outline when a single label crosses light and dark image details', () => {
		expect(
			selectAdaptiveTextTone(pixels([255, 0]), 2, 1, { x: 0, y: 0, width: 1, height: 1 }, 2, 1)
		).toBe('dark-outline');
		expect(
			selectAdaptiveTextTone(
				pixels([0, 0, 0, 0, 0, 255]),
				6,
				1,
				{ x: 0, y: 0, width: 1, height: 1 },
				6,
				1
			)
		).toBe('light-outline');
	});

	it('samples the visible cover crop rather than the hidden image edge', () => {
		const image = pixels([255, 0, 0, 255]);
		expect(selectAdaptiveTextTone(image, 4, 1, { x: 0, y: 0, width: 1, height: 1 }, 2, 1)).toBe(
			'light'
		);
	});

	it('composites transparent pixels over the active surface', () => {
		const transparent = new Uint8ClampedArray([0, 0, 0, 0]);
		const rect = { x: 0, y: 0, width: 1, height: 1 };
		expect(selectAdaptiveTextTone(transparent, 1, 1, rect, 1, 1, false)).toBe('dark');
		expect(selectAdaptiveTextTone(transparent, 1, 1, rect, 1, 1, true)).toBe('light');
	});

	it('prepared wallpaper sampling preserves per-pixel tone decisions', () => {
		const width = 16;
		const height = 12;
		const image = new Uint8ClampedArray(width * height * 4);
		for (let i = 0; i < image.length; i += 4) {
			image[i] = (i * 17) % 256;
			image[i + 1] = (i * 29) % 256;
			image[i + 2] = (i * 43) % 256;
			image[i + 3] = (i * 7) % 256;
		}
		for (const dark of [false, true]) {
			const selectPrepared = createAdaptiveTextToneSelector(image, width, height, dark);
			for (let i = 0; i < 40; i += 1) {
				const rect = {
					x: ((i * 7) % 20) / 20,
					y: ((i * 11) % 20) / 20,
					width: 0.04 + (i % 5) * 0.07,
					height: 0.04 + (i % 4) * 0.09
				};
				expect(selectPrepared(rect, 390, 844)).toBe(
					selectAdaptiveTextTone(image, width, height, rect, 390, 844, dark)
				);
			}
		}
	});

	it('matches exact per-pixel contrast ratio across 10,000 rectangles across opaque and transparent regions', () => {
		const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
		const darkLum =
			0.2126 * linear(15 / 255) + 0.7152 * linear(23 / 255) + 0.0722 * linear(42 / 255);
		const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

		function naiveReference(
			pixels: Uint8ClampedArray,
			w: number,
			h: number,
			viewportRect: { x: number; y: number; width: number; height: number },
			vw: number,
			vh: number,
			isDark: boolean
		) {
			const rect = mapViewportRectToCoverImageRect(viewportRect, vw, vh, w, h);
			const startX = Math.max(0, Math.min(w - 1, Math.floor(rect.x * w)));
			const endX = Math.max(startX + 1, Math.min(w, Math.ceil((rect.x + rect.width) * w)));
			const startY = Math.max(0, Math.min(h - 1, Math.floor(rect.y * h)));
			const endY = Math.max(startY + 1, Math.min(h, Math.ceil((rect.y + rect.height) * h)));
			const base = isDark ? 0 : 255;
			let darkC = Number.POSITIVE_INFINITY;
			let lightC = Number.POSITIVE_INFINITY;
			let sum = 0;
			let count = 0;
			for (let y = startY; y < endY; y += 1) {
				for (let x = startX; x < endX; x += 1) {
					const idx = (y * w + x) * 4;
					const alpha = pixels[idx + 3] / 255;
					const lum =
						0.2126 * linear((pixels[idx] * alpha + base * (1 - alpha)) / 255) +
						0.7152 * linear((pixels[idx + 1] * alpha + base * (1 - alpha)) / 255) +
						0.0722 * linear((pixels[idx + 2] * alpha + base * (1 - alpha)) / 255);
					darkC = Math.min(darkC, contrast(darkLum, lum));
					lightC = Math.min(lightC, contrast(1, lum));
					sum += lum;
					count += 1;
				}
			}
			if (darkC >= 4.5 && darkC >= lightC) return 'dark';
			if (lightC >= 4.5) return 'light';
			return sum / count >= 0.2 ? 'dark-outline' : 'light-outline';
		}

		// Include bright, dark, mixed and partially transparent bands.
		const w = 37;
		const h = 53;
		const img = new Uint8ClampedArray(w * h * 4);
		let seed = 1337;
		const nextRand = () => {
			seed = (seed * 1664525 + 1013904223) >>> 0;
			return seed / 0x100000000;
		};
		for (let y = 0; y < h; y += 1) {
			for (let x = 0; x < w; x += 1) {
				const idx = (y * w + x) * 4;
				const band = y < 18 ? 245 : y < 36 ? 12 : Math.floor(nextRand() * 256);
				img[idx] = band;
				img[idx + 1] = band;
				img[idx + 2] = band;
				img[idx + 3] = y > 45 ? Math.floor(nextRand() * 256) : 255;
			}
		}

		for (const isDark of [false, true]) {
			const fast = createAdaptiveTextToneSelector(img, w, h, isDark);
			for (let i = 0; i < 5000; i += 1) {
				const x = nextRand() * 0.9;
				const y = nextRand() * 0.9;
				const rect = {
					x,
					y,
					width: 0.01 + nextRand() * (1 - x),
					height: 0.01 + nextRand() * (1 - y)
				};
				const [vw, vh] = i % 2 ? [390, 844] : [844, 390];
				const expected = naiveReference(img, w, h, rect, vw, vh, isDark);
				expect(fast(rect, vw, vh)).toBe(expected);
				expect(selectAdaptiveTextTone(img, w, h, rect, vw, vh, isDark)).toBe(expected);
			}
		}
	});
});
