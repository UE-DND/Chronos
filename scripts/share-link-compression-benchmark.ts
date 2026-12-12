/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import zlib from 'node:zlib';
import { createTimetable, type Course, type Timetable } from '../packages/core/src/index.ts';
import { encodeTimetableToBinary } from '../packages/plugins/codec-share/src/share-link/chronos-share-binary.ts';
import { appendCrc32, bytesToBase64Url } from '../packages/codec-kit/src/index.ts';

interface BenchmarkResult {
	algorithm: string;
	compressedBytes: number;
	payloadChars: number;
	ratio: number;
	encodeMs: number;
	decodeMs: number;
}

const payloadChars = (bytes: Uint8Array) => 2 + bytesToBase64Url(bytes).length;

function bench(
	algorithm: string,
	encode: (input: Uint8Array) => Uint8Array,
	decode: (input: Uint8Array) => Uint8Array,
	input: Uint8Array
): BenchmarkResult {
	const encodeStart = performance.now();
	const compressed = encode(input);
	const encodeMs = performance.now() - encodeStart;

	const decodeStart = performance.now();
	const restored = decode(compressed);
	const decodeMs = performance.now() - decodeStart;

	if (restored.length !== input.length || restored.some((byte, i) => byte !== input[i])) {
		throw new Error(`${algorithm}: round-trip mismatch`);
	}

	return {
		algorithm,
		compressedBytes: compressed.length,
		payloadChars: payloadChars(compressed),
		ratio: compressed.length / input.length,
		encodeMs,
		decodeMs
	};
}

function runCase(input: Uint8Array): BenchmarkResult[] {
	const results: BenchmarkResult[] = [
		bench('deflate-raw (current)', zlib.deflateRawSync, zlib.inflateRawSync, input),
		...[1, 6, 9].map((level) =>
			bench(
				`deflate:${level}`,
				(data) => zlib.deflateSync(data, { level }),
				zlib.inflateSync,
				input
			)
		),
		...[1, 4, 6, 9, 11].map((level) =>
			bench(
				`brotli:${level}`,
				(data) =>
					zlib.brotliCompressSync(Buffer.from(data), {
						params: { [zlib.constants.BROTLI_PARAM_QUALITY]: level }
					}),
				(data) => new Uint8Array(zlib.brotliDecompressSync(Buffer.from(data))),
				input
			)
		),
		...[1, 3, 6, 9, 15, 19, 22].map((level) =>
			bench(
				`zstd:${level}`,
				(data) =>
					zlib.zstdCompressSync(Buffer.from(data), {
						params: { [zlib.constants.ZSTD_c_compressionLevel]: level }
					}),
				(data) => new Uint8Array(zlib.zstdDecompressSync(Buffer.from(data))),
				input
			)
		),
		...['6', '9', '9e'].map((preset) =>
			bench(
				`lzma/xz:${preset}`,
				(data) =>
					new Uint8Array(
						execFileSync('xz', [`-${preset}`, '--keep', '--stdout'], {
							input: Buffer.from(data),
							maxBuffer: 10 * 1024 * 1024
						})
					),
				(data) =>
					new Uint8Array(
						execFileSync('xz', ['--decompress', '--keep', '--stdout'], {
							input: Buffer.from(data),
							maxBuffer: 10 * 1024 * 1024
						})
					),
				input
			)
		)
	];
	return results.sort((left, right) => left.payloadChars - right.payloadChars);
}

function printResults(label: string, input: Uint8Array, results: BenchmarkResult[]): void {
	const baseline = results.find((entry) => entry.algorithm === 'deflate-raw (current)');
	console.log(`\n=== ${label} ===`);
	console.log(`raw binary (+CRC): ${input.length} bytes`);
	if (baseline) {
		console.log(
			`baseline payload: ${baseline.payloadChars} chars (${baseline.compressedBytes} B compressed)`
		);
	}
	console.log(
		'\n' +
			[
				'algorithm'.padEnd(22),
				'compressed'.padStart(10),
				'payload'.padStart(8),
				'saved'.padStart(8),
				'ratio'.padStart(7),
				'enc ms'.padStart(8),
				'dec ms'.padStart(8)
			].join(' ')
	);
	console.log('-'.repeat(81));

	for (const result of results) {
		const saved =
			baseline && result.algorithm !== baseline.algorithm
				? `${(((baseline.payloadChars - result.payloadChars) / baseline.payloadChars) * 100).toFixed(1)}%`
				: '—';
		console.log(
			[
				result.algorithm.padEnd(22),
				String(result.compressedBytes).padStart(10),
				String(result.payloadChars).padStart(8),
				saved.padStart(8),
				result.ratio.toFixed(3).padStart(7),
				result.encodeMs.toFixed(2).padStart(8),
				result.decodeMs.toFixed(2).padStart(8)
			].join(' ')
		);
	}
}

function createSyntheticTimetable(id: string, count: number): Timetable {
	const teachers = ['张老师', '李老师', '王老师', '赵老师', '刘老师'];
	const locations = ['弘远楼A0401', '弘远楼A0402', '弘远楼A0409', '弘远楼B0315', '弘远楼D0429'];
	const names = [
		'编译原理',
		'数据结构',
		'操作系统',
		'计算机网络',
		'数据库原理',
		'软件工程',
		'人工智能',
		'机器学习',
		'线性代数',
		'概率统计',
		'大学英语',
		'马克思主义',
		'体育',
		'形势与政策',
		'创新创业'
	];
	const courses: Course[] = Array.from({ length: count }, (_, index) => ({
		id: `c${index + 1}`,
		name: names[index % names.length]!,
		teacher: teachers[index % teachers.length]!,
		location: `两江校区 ${locations[index % locations.length]!}`,
		dayOfWeek: (index % 7) + 1,
		startPeriod: (index % 8) + 1,
		endPeriod: (index % 8) + 2,
		weeks: Array.from({ length: 16 }, (_, w) => w + 1),
		remark: ''
	}));
	return createTimetable({
		id,
		name: '2025-2026学年第2学期',
		courses,
		createdAt: 1,
		updatedAt: 1,
		academicConfig: {
			termStartDate: '2026-03-02',
			startWeek: 1,
			endWeek: 20,
			periodTimes: []
		},
		importMetadata: { source: 'SHARED_JSON' }
	});
}

const fixtureTimetable = JSON.parse(
	readFileSync(
		resolve(import.meta.dirname, '../packages/core/tests/fixtures/timetable.json'),
		'utf8'
	)
) as Timetable;

const cases = [
	{ label: 'fixture timetable', timetable: fixtureTimetable },
	{ label: '15 courses', timetable: createSyntheticTimetable('large-15', 15) },
	{ label: '25 courses', timetable: createSyntheticTimetable('large-25', 25) }
];

console.log('Chronos share-link compression benchmark');
console.log('payload chars = len("1." + base64url(compressed))');

for (const { label, timetable } of cases) {
	const binary = appendCrc32(encodeTimetableToBinary(timetable));
	printResults(label, binary, runCase(binary));
}
