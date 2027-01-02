import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import {
	clearCanvasTextFitCache,
	countBreakAllLines,
	fitsFullTitle,
	type TextFitStyleSnapshot
} from '../src/utils/canvas-text-fit';

const fixedCharWidth = (ch: string) => (ch === ' ' ? 4 : 10);

const snapshot: TextFitStyleSnapshot = {
	fontKey: 'test-font',
	canvasFont: 'normal 600 12px sans-serif',
	lineHeightPx: 15,
	letterSpacingPx: 0,
	canUseCanvas: true
};

afterEach(() => {
	clearCanvasTextFitCache();
	vi.unstubAllGlobals();
});

describe('canvas-text-fit', () => {
	it('counts break-all wrapped lines with whitespace collapse and hanging spaces', () => {
		// 5 chars * 10px = 50px fits in 50px on 1 line; 6 chars wraps to 2 lines
		expect(countBreakAllLines('高等数学课', 50, 0, fixedCharWidth)).toBe(1);
		expect(countBreakAllLines('高等数学课程', 50, 0, fixedCharWidth)).toBe(2);
		// Consecutive spaces collapse to one 4px space; leading/trailing spaces trim
		expect(countBreakAllLines('  AB   CD  ', 50, 0, fixedCharWidth)).toBe(1);
		// Hanging space at end of line does not push the next line early
		expect(countBreakAllLines('ABCDE FGHIJ', 50, 0, fixedCharWidth)).toBe(2);
		// Letter spacing accounts for gaps between characters on a line
		// 4 chars * 10 + 3 * 2 = 46 <= 50; 5 chars * 10 + 4 * 2 = 58 > 50
		expect(countBreakAllLines('ABCD', 50, 2, fixedCharWidth)).toBe(1);
		expect(countBreakAllLines('ABCDE', 50, 2, fixedCharWidth)).toBe(2);
	});

	it('accepts mixed CJK/ASCII/punctuation titles only when safely within margins', () => {
		vi.stubGlobal('document', {
			createElement: () => ({
				getContext: () => ({
					font: '',
					measureText: (text: string) => {
						let width = 0;
						for (const ch of text) width += fixedCharWidth(ch);
						return { width };
					}
				})
			})
		});

		// Single-line fit with punctuation ("高等数学（A）" = 70px <= 80 - 4)
		expect(fitsFullTitle('高等数学（A）', 80, 20, snapshot)).toBe(true);
		// Multi-line mixed Han + ASCII + space ("数据库 SQL 调优" wraps to 2 lines at safeWidth=50 -> 2*15+2=32px)
		expect(fitsFullTitle('数据库 SQL 调优', 54, 33, snapshot)).toBe(true);
		expect(fitsFullTitle('数据库 SQL 调优', 54, 31, snapshot)).toBe(false);
		// Multi-line with CJK brackets reserves an extra kinsoku line (2 lines -> requires 3*15+2=47px)
		expect(fitsFullTitle('高等数学（下）', 54, 40, snapshot)).toBe(false);
		expect(fitsFullTitle('高等数学（下）', 54, 48, snapshot)).toBe(true);
		// Complex scripts / emoji always defer to DOM measurement
		expect(fitsFullTitle('体育 🏸', 200, 100, snapshot)).toBe(false);
	});
});
