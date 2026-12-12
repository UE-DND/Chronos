/** Precomputed format bits for error-correction level L with mask pattern 0. */
export const FORMAT_L_MASK0 = 0x77c4 ^ 0x5412;

/** Finder alignment pattern center coordinates per ISO/IEC 18004 version (1..40). */
export function alignmentPatternPositions(version: number): number[] {
	if (version === 1) return [];
	const num = Math.floor(version / 7) + 2;
	const step = version === 32 ? 26 : Math.floor((version * 4 + num * 2 + 1) / (num * 2 - 2)) * 2;
	return [6, ...Array.from({ length: num - 1 }, (_, i) => version * 4 + 10 - (num - 2 - i) * step)];
}

/** BCH(18,6)-encoded version info bit pattern for versions 7..40. */
export function versionInfoBits(version: number): number {
	let rem = version;
	for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
	return (version << 12) | rem;
}
