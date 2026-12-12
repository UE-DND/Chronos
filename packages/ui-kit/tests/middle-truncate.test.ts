import { describe, expect, it } from 'vite-plus/test';
import { cutBoundaryIndices, toGraphemes, truncateMiddleByFit } from '../src/utils/middle-truncate';

/** Every grapheme is width 10; ellipsis is also one unit. */
const unitMeasure = (text: string) => toGraphemes(text).length * 10;

describe('middle-truncate', () => {
	it('punctuation creates snap cut boundaries', () => {
		const title = '毛泽东思想：概论';
		const graphemes = toGraphemes(title);
		const boundaries = cutBoundaryIndices(title, graphemes);
		const colonAt = graphemes.findIndex((g) => g === '：');
		expect(colonAt).toBeGreaterThan(0);
		expect(boundaries).toContain(colonAt);
		expect(boundaries).toContain(colonAt + 1);
	});

	it('truncateMiddleByFit binary-searches against a fits predicate', () => {
		const text = 'ABCDEFGHIJKL';
		// Capacity: 7 grapheme-units including ellipsis → retain 6 → ABC…JKL
		expect(truncateMiddleByFit(text, (candidate) => unitMeasure(candidate) <= 70)).toBe('ABC…JKL');
		// Two-line wrap capacity: 5 graphemes per line × 2 lines = 10 → ABCDE…IJKL
		expect(
			truncateMiddleByFit(text, (candidate) => Math.ceil(toGraphemes(candidate).length / 5) <= 2)
		).toBe('ABCDE…IJKL');
	});

	it('falls back cleanly when Intl.Segmenter is unavailable', () => {
		const originalSegmenter = Intl.Segmenter;
		Object.defineProperty(Intl, 'Segmenter', {
			value: undefined,
			configurable: true,
			writable: true
		});
		try {
			const text = '毛泽东思想：概论课程名称很长';
			const graphemes = toGraphemes(text);
			expect(graphemes.join('')).toBe(text);
			const boundaries = cutBoundaryIndices(text, graphemes);
			expect(boundaries[0]).toBe(0);
			expect(boundaries.at(-1)).toBe(graphemes.length);
			const truncated = truncateMiddleByFit(text, (candidate) => unitMeasure(candidate) <= 70);
			expect(truncated).toContain('…');
		} finally {
			Object.defineProperty(Intl, 'Segmenter', {
				value: originalSegmenter,
				configurable: true,
				writable: true
			});
		}
	});
});
