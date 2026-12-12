import type { Course, PeriodTime, ReadonlyTimetable, Timetable } from '@chronos/core';
import {
	AcademicCalendarService,
	CURRENT_TIMETABLE_SCHEMA_VERSION,
	deriveWeekendViewPrefs,
	formatIsoDate,
	normalizedCourseName,
	normalizeTimetableName,
	parseTimeMinutesStrict,
	todayIsoDate
} from '@chronos/core';
import {
	assertValidWeeks,
	MAX_TIMETABLE_WEEK as MAX_WEEK,
	readStringEntries,
	StringInterner,
	writeStringEntries
} from '@chronos/codec-kit';
import { consolidateCourses } from './import-course-utils';
import {
	NO_BUILDING,
	parseLocation,
	readRoomBytes,
	ROOM_BYTE_LENGTH,
	writeRoomBytes
} from './location-codec';
import { WeekMaskTable } from './week-mask-table';
import { ShareBinaryDecodeError } from './share-binary-decode-error';

const MAGIC = [0x43, 0x53] as const;
const VERSION = 0x01;
const TERM_EPOCH = Date.UTC(2020, 0, 1);
const DEFAULT_END_WEEK = 20;
const MAX_STRINGS = 255;
const MAX_COURSES = 255;
const MAX_PERIOD_COUNT = 32;
const MAX_TEACHERS = 14;
const NO_TEACHER_SLOT = 0x0f;
const MINUTES_PER_DAY = 24 * 60;

const FLAG_HAS_REMARKS = 1 << 0;
const FLAG_CUSTOM_END_WEEK = 1 << 1;
const FLAG_GLOBAL_WEEK_MASK = 1 << 2;
const FLAG_SINGLE_BUILDING = 1 << 3;

interface EncodedCourse {
	nameIdx: number;
	dayPeriod: number;
	endTeacher: number;
	buildingIdx: number;
	room: string;
	weekMaskIdx: number;
	remarkIdx: number;
	isSplitLocation: boolean;
}

const pushU16 = (target: number[], v: number) => target.push(v & 0xff, (v >> 8) & 0xff);

function dateToDaysSinceEpoch(isoDate: string): number {
	const [year, month, day] = isoDate.split('-').map((part) => Number.parseInt(part, 10));
	if (!year || !month || !day) throw new ShareBinaryDecodeError('invalid term start date');
	return Math.floor((Date.UTC(year, month - 1, day) - TERM_EPOCH) / 86_400_000);
}

function parsePeriodClock(value: string): number {
	const minutes = parseTimeMinutesStrict(value);
	if (minutes === undefined) throw new ShareBinaryDecodeError('invalid period time');
	return minutes;
}

function formatPeriodClock(minutes: number): string {
	if (minutes < 0 || minutes >= MINUTES_PER_DAY)
		throw new ShareBinaryDecodeError('invalid period minutes');
	return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function writeStringTable(strings: readonly string[], target: number[]): void {
	target.push(strings.length);
	writeStringEntries(strings, target);
}

function readU8StringTable(
	bytes: Uint8Array,
	offset: number,
	label: string
): { strings: string[]; nextOffset: number } {
	const count = bytes[offset];
	if (count === undefined) throw new ShareBinaryDecodeError(`truncated ${label} table`);
	try {
		return readStringEntries(bytes, offset + 1, count);
	} catch {
		throw new ShareBinaryDecodeError(`truncated ${label} entry`);
	}
}

function writePeriodTimes(periodTimes: readonly PeriodTime[], target: number[]): void {
	if (periodTimes.length > MAX_PERIOD_COUNT)
		throw new ShareBinaryDecodeError('too many period times');
	target.push(periodTimes.length);
	for (const period of periodTimes) {
		if (period.index < 1 || period.index > MAX_PERIOD_COUNT)
			throw new ShareBinaryDecodeError('invalid period index');
		target.push(period.index);
		pushU16(target, parsePeriodClock(period.startTime));
		pushU16(target, parsePeriodClock(period.endTime));
	}
}

function readPeriodTimes(
	bytes: Uint8Array,
	offset: number
): { periodTimes: PeriodTime[]; nextOffset: number } {
	const count = bytes[offset];
	if (count === undefined) throw new ShareBinaryDecodeError('truncated period table');
	let nextOffset = offset + 1;
	const periodTimes: PeriodTime[] = [];
	for (let i = 0; i < count; i += 1) {
		if (nextOffset + 5 > bytes.length) throw new ShareBinaryDecodeError('truncated period entry');
		periodTimes.push({
			index: bytes[nextOffset],
			startTime: formatPeriodClock(bytes[nextOffset + 1] | (bytes[nextOffset + 2] << 8)),
			endTime: formatPeriodClock(bytes[nextOffset + 3] | (bytes[nextOffset + 4] << 8))
		});
		nextOffset += 5;
	}
	return { periodTimes, nextOffset };
}

function sharedBuildingIndex(courses: EncodedCourse[]): number {
	let buildingIdx = -1;
	for (const course of courses) {
		if (!course.isSplitLocation || course.buildingIdx === NO_BUILDING) return -1;
		if (buildingIdx === -1) buildingIdx = course.buildingIdx;
		else if (buildingIdx !== course.buildingIdx) return -1;
	}
	return buildingIdx;
}

const academicCalendarService = new AcademicCalendarService();

function normalizeTimetable(timetable: ReadonlyTimetable): ReadonlyTimetable {
	const termStartDate = academicCalendarService.normalizeTermStartDate(
		timetable.academicConfig.termStartDate,
		todayIsoDate()
	);
	return {
		...timetable,
		name: normalizeTimetableName(timetable.name),
		academicConfig: { ...timetable.academicConfig, termStartDate },
		courses: consolidateCourses(
			timetable.courses.map((course) => ({
				...course,
				weeks: [...course.weeks],
				name: normalizedCourseName(course.name),
				teacher: (course.teacher ?? '').trim(),
				location: (course.location ?? '').trim(),
				remark: course.remark?.trim() ?? ''
			}))
		)
	};
}

export function encodeTimetableToBinary(timetable: ReadonlyTimetable): Uint8Array {
	const normalized = normalizeTimetable(timetable);
	if (normalized.courses.length === 0) throw new ShareBinaryDecodeError('timetable has no courses');
	if (normalized.courses.length > MAX_COURSES) throw new ShareBinaryDecodeError('too many courses');

	const pool = new StringInterner({ maxEntries: MAX_STRINGS, seed: normalized.name });
	const weekMaskTable = new WeekMaskTable();
	const teacherPool = new StringInterner({ maxEntries: MAX_TEACHERS });
	const endWeek = normalized.academicConfig.endWeek || DEFAULT_END_WEEK;
	if (endWeek > MAX_WEEK) throw new ShareBinaryDecodeError(`week out of range: ${endWeek}`);
	const hasRemarks = normalized.courses.some((c) => Boolean(c.remark?.length));

	const firstWeeks = normalized.courses[0].weeks;
	const globalWeekMask = normalized.courses.every(
		(c) => c.weeks.length === firstWeeks.length && c.weeks.every((w, i) => w === firstWeeks[i])
	);
	const globalWeekMaskIdx = globalWeekMask ? weekMaskTable.intern(firstWeeks) : -1;

	const encodedCourses: EncodedCourse[] = normalized.courses.map((course) => {
		if (!course.name) throw new ShareBinaryDecodeError('course name is required');
		assertValidWeeks(course.weeks);
		const nameIdx = pool.intern(course.name);
		const rawTeacherIdx = teacherPool.intern(course.teacher);
		const teacherSlot = rawTeacherIdx >= 0 ? rawTeacherIdx + 1 : NO_TEACHER_SLOT;
		const remarkIdx = course.remark ? pool.intern(course.remark) : -1;
		const parsed = parseLocation(course.location);
		const buildingIdx =
			parsed.kind === 'split'
				? pool.intern(parsed.building)
				: parsed.value
					? pool.intern(parsed.value)
					: NO_BUILDING;
		return {
			nameIdx,
			dayPeriod:
				((course.dayOfWeek & 0x07) << 5) |
				(((course.startPeriod - 1) & 0x0f) << 1) |
				(remarkIdx >= 0 ? 1 : 0),
			endTeacher: ((course.endPeriod & 0x0f) << 4) | (teacherSlot & 0x0f),
			buildingIdx,
			room: parsed.kind === 'split' ? parsed.room : '',
			weekMaskIdx: globalWeekMask ? globalWeekMaskIdx : weekMaskTable.intern(course.weeks),
			remarkIdx,
			isSplitLocation: parsed.kind === 'split'
		};
	});

	const singleBuildingIdx = sharedBuildingIndex(encodedCourses);
	const flags =
		(hasRemarks ? FLAG_HAS_REMARKS : 0) |
		(endWeek !== DEFAULT_END_WEEK ? FLAG_CUSTOM_END_WEEK : 0) |
		(globalWeekMask ? FLAG_GLOBAL_WEEK_MASK : 0) |
		(singleBuildingIdx >= 0 ? FLAG_SINGLE_BUILDING : 0);

	const bytes: number[] = [...MAGIC, VERSION, flags];
	pushU16(bytes, dateToDaysSinceEpoch(normalized.academicConfig.termStartDate));
	if (flags & FLAG_CUSTOM_END_WEEK) bytes.push(endWeek);
	bytes.push(normalized.courses.length);
	if (flags & FLAG_SINGLE_BUILDING) bytes.push(singleBuildingIdx);
	writePeriodTimes(normalized.academicConfig.periodTimes, bytes);
	writeStringTable(pool.strings, bytes);
	weekMaskTable.write(bytes);
	writeStringTable(teacherPool.strings, bytes);

	for (const c of encodedCourses) bytes.push(c.nameIdx);
	for (const c of encodedCourses) bytes.push(c.dayPeriod);
	for (const c of encodedCourses) bytes.push(c.endTeacher);
	if (!(flags & FLAG_SINGLE_BUILDING)) for (const c of encodedCourses) bytes.push(c.buildingIdx);
	for (const c of encodedCourses) writeRoomBytes(c.room, bytes);
	if (!(flags & FLAG_GLOBAL_WEEK_MASK)) for (const c of encodedCourses) bytes.push(c.weekMaskIdx);
	if (flags & FLAG_HAS_REMARKS)
		for (const c of encodedCourses) bytes.push(Math.max(0, c.remarkIdx));

	return Uint8Array.from(bytes);
}

export function decodeBinaryToTimetable(bytes: Uint8Array, now = Date.now()): Timetable {
	if (bytes.length < 6) throw new ShareBinaryDecodeError('payload too short');
	if (bytes[0] !== MAGIC[0] || bytes[1] !== MAGIC[1])
		throw new ShareBinaryDecodeError('invalid magic');
	if (bytes[2] !== VERSION) throw new ShareBinaryDecodeError('unsupported version');

	const flags = bytes[3];
	const termDays = bytes[4] | (bytes[5] << 8);
	let offset = 6;
	const readByte = (err: string): number => {
		const value = bytes[offset++];
		if (value === undefined) throw new ShareBinaryDecodeError(err);
		return value;
	};

	let endWeek = DEFAULT_END_WEEK;
	if (flags & FLAG_CUSTOM_END_WEEK) {
		endWeek = readByte('truncated header');
		if (endWeek > MAX_WEEK) throw new ShareBinaryDecodeError(`week out of range: ${endWeek}`);
	}
	const courseCount = bytes[offset++];
	if (!courseCount) throw new ShareBinaryDecodeError('no courses in payload');

	const hasSingleBuilding = Boolean(flags & FLAG_SINGLE_BUILDING);
	const singleBuildingIdx = hasSingleBuilding ? readByte('truncated header') : -1;

	const periods = readPeriodTimes(bytes, offset);
	offset = periods.nextOffset;
	const strTable = readU8StringTable(bytes, offset, 'string');
	offset = strTable.nextOffset;
	const weekTable = WeekMaskTable.read(bytes, offset);
	offset = weekTable.nextOffset;
	const teacherTable = readU8StringTable(bytes, offset, 'teacher');
	offset = teacherTable.nextOffset;

	const takeCol = (len: number) => {
		const start = offset;
		offset += len;
		return start;
	};
	const hasGlobalWeekMask = Boolean(flags & FLAG_GLOBAL_WEEK_MASK);
	const hasRemarks = Boolean(flags & FLAG_HAS_REMARKS);
	const nameCol = takeCol(courseCount);
	const dayPeriodCol = takeCol(courseCount);
	const endTeacherCol = takeCol(courseCount);
	const buildingCol = hasSingleBuilding ? -1 : takeCol(courseCount);
	const roomCol = takeCol(courseCount * ROOM_BYTE_LENGTH);
	const weekMaskCol = hasGlobalWeekMask ? -1 : takeCol(courseCount);
	const remarkCol = hasRemarks ? takeCol(courseCount) : -1;
	if (bytes.length < offset) throw new ShareBinaryDecodeError('truncated course columns');

	const strings = strTable.strings;
	const courses: Course[] = [];
	for (let i = 0; i < courseCount; i += 1) {
		const dayPeriod = bytes[dayPeriodCol + i];
		const dayOfWeek = (dayPeriod >> 5) & 0x07;
		const startPeriod = ((dayPeriod >> 1) & 0x0f) + 1;
		if (dayOfWeek < 1 || dayOfWeek > 7) throw new ShareBinaryDecodeError('invalid day of week');
		const endTeacher = bytes[endTeacherCol + i];
		const endPeriod = (endTeacher >> 4) & 0x0f;
		const teacherSlot = endTeacher & 0x0f;
		const name = strings[bytes[nameCol + i]];
		if (!name) throw new ShareBinaryDecodeError('invalid course name index');
		const buildingIdx = hasSingleBuilding ? singleBuildingIdx : bytes[buildingCol + i];
		const building = buildingIdx === NO_BUILDING ? '' : (strings[buildingIdx] ?? '');
		const room = readRoomBytes(bytes, roomCol + i * ROOM_BYTE_LENGTH);
		const remarkIdx = hasRemarks ? bytes[remarkCol + i] : 0;

		courses.push({
			id: `share-course-${i + 1}`,
			name,
			teacher:
				teacherSlot === NO_TEACHER_SLOT || teacherSlot === 0
					? ''
					: (teacherTable.strings[teacherSlot - 1] ?? ''),
			location: building ? (room ? `${building}${room}` : building) : '',
			dayOfWeek,
			startPeriod,
			endPeriod: Math.max(startPeriod, endPeriod),
			weeks: weekTable.table.decode(hasGlobalWeekMask ? 0 : bytes[weekMaskCol + i]),
			remark: remarkIdx > 0 ? (strings[remarkIdx] ?? '') : ''
		});
	}

	courses.sort(
		(a, b) =>
			a.dayOfWeek - b.dayOfWeek || a.startPeriod - b.startPeriod || a.name.localeCompare(b.name)
	);

	return {
		schemaVersion: CURRENT_TIMETABLE_SCHEMA_VERSION,
		id: 'share-import',
		name: normalizeTimetableName(strings[0] ?? ''),
		courses,
		createdAt: now,
		updatedAt: now,
		academicConfig: {
			termStartDate: formatIsoDate(new Date(TERM_EPOCH + termDays * 86_400_000)),
			startWeek: 1,
			endWeek,
			periodTimes: periods.periodTimes
		},
		importMetadata: { source: 'share-link' },
		viewPrefs: { ...deriveWeekendViewPrefs(courses), showNonCurrentWeekCourses: false }
	};
}

export { ShareBinaryDecodeError } from './share-binary-decode-error';
