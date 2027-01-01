import { describe, expect, it } from 'vite-plus/test';
import { countBreakAllLines } from '../src/utils/canvas-text-fit';

const fixedCharWidth = (ch: string) => (ch === ' ' ? 4 : 10);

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
});
