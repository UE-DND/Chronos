export interface VersionEccSpec {
	eccPerBlock: number;
	blocks: { count: number; dataCodewords: number }[];
}

/** ISO/IEC 18004 Level-L specs for V1..V40: [eccPerBlock, count1, data1, count2?, data2?]. */
const RAW_SPECS_L: ReadonlyArray<readonly [number, number, number, number?, number?]> = [
	[7, 1, 19],
	[10, 1, 34],
	[15, 1, 55],
	[20, 1, 80],
	[26, 1, 108],
	[18, 2, 68],
	[20, 2, 78],
	[24, 2, 97],
	[30, 2, 116],
	[18, 2, 68, 2, 69],
	[20, 4, 81],
	[24, 2, 92, 2, 93],
	[26, 4, 107],
	[30, 3, 115, 1, 116],
	[22, 5, 87, 1, 88],
	[24, 5, 98, 1, 99],
	[28, 1, 107, 5, 108],
	[30, 5, 120, 1, 121],
	[28, 3, 113, 4, 114],
	[28, 3, 107, 5, 108],
	[28, 4, 116, 4, 117],
	[28, 2, 123, 7, 124],
	[30, 4, 117, 5, 118],
	[30, 6, 121, 4, 122],
	[26, 8, 107, 4, 108],
	[28, 10, 114, 2, 115],
	[30, 8, 122, 4, 123],
	[30, 3, 117, 10, 118],
	[30, 7, 116, 7, 117],
	[30, 5, 115, 10, 116],
	[30, 13, 115, 3, 116],
	[30, 17, 115],
	[30, 17, 115, 1, 116],
	[30, 13, 115, 6, 116],
	[30, 12, 121, 7, 122],
	[30, 6, 121, 14, 122],
	[30, 17, 122, 4, 123],
	[30, 4, 122, 18, 123],
	[30, 20, 117, 4, 118],
	[30, 19, 118, 6, 119]
];

export const ECC_SPECS_L: VersionEccSpec[] = RAW_SPECS_L.map(([eccPerBlock, c1, d1, c2, d2]) => ({
	eccPerBlock,
	blocks:
		c2 !== undefined && d2 !== undefined
			? [
					{ count: c1, dataCodewords: d1 },
					{ count: c2, dataCodewords: d2 }
				]
			: [{ count: c1, dataCodewords: d1 }]
}));
