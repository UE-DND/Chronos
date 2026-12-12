import { alignmentPatternPositions, FORMAT_L_MASK0, versionInfoBits } from './qr-layout-tables';
import { encodePayloadToCodewords, selectVersion } from './qr-payload-encoder';

export interface QrMatrix {
	size: number;
	modules: boolean[][];
}

const textEncoder = new TextEncoder();

/** Build a boolean module matrix for the given UTF-8 text (versions 1–40, level L). */
export function buildQrMatrix(text: string, version: number): QrMatrix {
	const size = version * 4 + 17;
	const modules: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
	const codewords = encodePayloadToCodewords(text, version);

	const set = (r: number, c: number, val: boolean) => {
		if (r >= 0 && r < size && c >= 0 && c < size) modules[r][c] = val;
	};

	const placeFinder = (row: number, col: number) => {
		for (let r = -1; r <= 7; r++) {
			for (let c = -1; c <= 7; c++) {
				const inCore =
					r >= 0 &&
					r <= 6 &&
					c >= 0 &&
					c <= 6 &&
					(r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
				set(row + r, col + c, inCore);
			}
		}
	};

	placeFinder(0, 0);
	placeFinder(0, size - 7);
	placeFinder(size - 7, 0);

	for (let i = 8; i < size - 8; i++) {
		if (modules[6][i] === null) modules[6][i] = i % 2 === 0;
		if (modules[i][6] === null) modules[i][6] = i % 2 === 0;
	}

	const alignPos = alignmentPatternPositions(version);
	for (const r of alignPos) {
		for (const c of alignPos) {
			if (modules[r][c] !== null) continue;
			for (let dr = -2; dr <= 2; dr++)
				for (let dc = -2; dc <= 2; dc++)
					set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
		}
	}

	modules[size - 8][8] = true;
	for (let i = 0; i < 9; i++) {
		if (modules[8][i] === null) modules[8][i] = false;
		if (modules[i][8] === null) modules[i][8] = false;
	}
	for (let i = 0; i < 8; i++) {
		if (modules[8][size - 1 - i] === null) modules[8][size - 1 - i] = false;
		if (modules[size - 1 - i][8] === null) modules[size - 1 - i][8] = false;
	}

	if (version >= 7) {
		const vBits = versionInfoBits(version);
		for (let i = 0; i < 18; i++) {
			const bit = ((vBits >> i) & 1) === 1;
			const r = Math.floor(i / 3);
			const c = (i % 3) + size - 11;
			modules[r][c] = bit;
			modules[c][r] = bit;
		}
	}

	// Zigzag data placement with mask 0 ((row + col) % 2 === 0) applied inline on unassigned cells.
	let bitIndex = 0;
	let row = size - 1;
	let dir = -1;
	for (let col = size - 1; col > 0; col -= 2) {
		if (col === 6) col--;
		while (true) {
			for (let c = 0; c < 2; c++) {
				const currCol = col - c;
				if (modules[row][currCol] === null) {
					const byteIdx = bitIndex >> 3;
					const bitVal =
						byteIdx < codewords.length
							? ((codewords[byteIdx] >> (7 - (bitIndex & 7))) & 1) === 1
							: false;
					modules[row][currCol] = (row + currCol) % 2 === 0 ? !bitVal : bitVal;
					bitIndex++;
				}
			}
			row += dir;
			if (row < 0 || row >= size) {
				dir = -dir;
				row += dir;
				break;
			}
		}
	}

	for (let i = 0; i < 15; i++) {
		const bit = ((FORMAT_L_MASK0 >> i) & 1) === 1;
		modules[8][i < 6 ? i : i < 8 ? i + 1 : size - 15 + i] = bit;
		modules[i < 8 ? size - 1 - i : 14 - i][8] = bit;
	}

	return { size, modules: modules as boolean[][] };
}

export function generateQrMatrix(text: string): QrMatrix {
	return buildQrMatrix(text, selectVersion(textEncoder.encode(text).length));
}
