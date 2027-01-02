const DEFAULT_ELLIPSIS = '…';
const PUNCT_CUT = /[\s《》「」『』【】（）()·—\-、，,：:；;！!？?.…]/u;

let graphemeSegmenter: Intl.Segmenter | null | undefined;
let wordSegmenter: Intl.Segmenter | null | undefined;

export function toGraphemes(text: string): string[] {
	if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
		graphemeSegmenter ??= new Intl.Segmenter('und', { granularity: 'grapheme' });
		return Array.from(graphemeSegmenter.segment(text), (part) => part.segment);
	}
	return Array.from(text);
}

export function cutBoundaryIndices(text: string, graphemes: string[]): number[] {
	const length = graphemes.length;
	const boundaries = new Set<number>([0, length]);
	if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
		wordSegmenter ??= new Intl.Segmenter('zh-CN', { granularity: 'word' });
		const charToGrapheme = new Uint32Array(text.length + 1);
		let charOffset = 0;
		for (let g = 0; g < length; g += 1) {
			const gLen = graphemes[g].length;
			charToGrapheme.fill(g, charOffset, charOffset + gLen);
			charOffset += gLen;
		}
		charToGrapheme[charOffset] = length;
		for (const part of wordSegmenter.segment(text)) {
			if (!part.isWordLike) continue;
			boundaries.add(charToGrapheme[part.index]);
			boundaries.add(charToGrapheme[part.index + part.segment.length]);
		}
	}
	for (let i = 1; i < length; i += 1) {
		if (PUNCT_CUT.test(graphemes[i - 1]) || PUNCT_CUT.test(graphemes[i])) boundaries.add(i);
	}
	return [...boundaries].sort((a, b) => a - b);
}

export function snapMiddleLengths(
	graphemes: string[],
	retained: number,
	boundaries?: number[]
): { prefixLength: number; suffixLength: number } {
	if (retained <= 0) return { prefixLength: 0, suffixLength: 0 };
	if (retained >= graphemes.length) return { prefixLength: graphemes.length, suffixLength: 0 };
	const rawPrefix = Math.ceil(retained / 2);
	const rawSuffix = Math.floor(retained / 2);
	const cuts = boundaries ?? cutBoundaryIndices(graphemes.join(''), graphemes);
	const prefixCut = cuts.findLast((item) => item <= rawPrefix);
	const prefixLength = prefixCut ? prefixCut : rawPrefix;
	const snappedStart = cuts.find((item) => item >= graphemes.length - rawSuffix);
	const suffixLength =
		snappedStart != null && snappedStart < graphemes.length
			? graphemes.length - snappedStart
			: rawSuffix;
	return { prefixLength, suffixLength };
}

export function buildMiddleCandidate(
	graphemes: string[],
	retained: number,
	ellipsis: string,
	boundaries?: number[]
): string {
	if (retained <= 0) return ellipsis;
	if (retained >= graphemes.length) return graphemes.join('');
	const { prefixLength, suffixLength } = snapMiddleLengths(graphemes, retained, boundaries);
	if (prefixLength <= 0 && suffixLength <= 0) return ellipsis;
	const prefix = graphemes.slice(0, prefixLength).join('');
	const suffix = suffixLength > 0 ? graphemes.slice(graphemes.length - suffixLength).join('') : '';
	return `${prefix}${ellipsis}${suffix}`;
}

/** Share the same Unicode cuts and candidates between the predicted and actual fit. */
export function prepareMiddleTruncation(text: string, ellipsis = DEFAULT_ELLIPSIS) {
	const graphemes = toGraphemes(text);
	const boundaries = cutBoundaryIndices(text, graphemes);
	const length = graphemes.length;
	const candidates = new Map<number, string>();
	function candidate(retained: number): string {
		let value = candidates.get(retained);
		if (value === undefined) {
			value = buildMiddleCandidate(graphemes, retained, ellipsis, boundaries);
			candidates.set(retained, value);
		}
		return value;
	}

	function findRetained(fits: (value: string) => boolean): number {
		let best = 0;
		let low = 0;
		let high = length;
		while (low <= high) {
			const retained = Math.floor((low + high) / 2);
			if (fits(candidate(retained))) {
				best = retained;
				low = retained + 1;
			} else {
				high = retained - 1;
			}
		}
		return best;
	}
	return { length, candidate, findRetained };
}

export function truncateMiddleByFit(
	text: string,
	fits: (candidate: string) => boolean,
	ellipsis = DEFAULT_ELLIPSIS,
	prepared?: ReturnType<typeof prepareMiddleTruncation>
): string {
	if (!text || fits(text)) return text;
	if (!fits(ellipsis)) return '';
	const plan = prepared ?? prepareMiddleTruncation(text, ellipsis);
	return plan.candidate(plan.findRetained(fits));
}
