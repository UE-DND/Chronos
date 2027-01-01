import type { Course } from '@chronos/core';
import { normalizeTimetableName, type Timetable } from '#lib/models/timetable.ts';
import type { CourseRow, TimetableRow } from './db';
import { encodeTimetableConfig, decodeTimetableConfig } from './timetable-config-codec';

export function courseToRow(course: Course, timetableId: string): CourseRow {
	return {
		id: course.id,
		timetableId,
		name: course.name,
		teacher: course.teacher,
		location: course.location,
		dayOfWeek: course.dayOfWeek,
		startPeriod: course.startPeriod,
		endPeriod: course.endPeriod,
		weeksCsv: course.weeks.join(','),
		remark: course.remark ?? ''
	};
}

const WEEKS_CSV_FAST_RE = /^-?\d{1,15}(?:,-?\d{1,15})*$/;

function parseWeeksCsv(weeksCsv: string): number[] {
	if (weeksCsv === '') return [];
	return weeksCsv.split(',').map((token) => {
		const week = Number(token);
		if (!/^-?\d+$/.test(token) || !Number.isSafeInteger(week)) {
			throw new TypeError('Invalid stored course weeks');
		}
		return week;
	});
}

export function assertValidWeeksCsv(weeksCsv: string): void {
	if (typeof weeksCsv !== 'string') throw new TypeError('Invalid stored course weeks');
	if (weeksCsv === '' || WEEKS_CSV_FAST_RE.test(weeksCsv)) return;
	parseWeeksCsv(weeksCsv);
}

export function courseFromRow(row: CourseRow): Course {
	return {
		id: row.id,
		name: row.name,
		teacher: row.teacher,
		location: row.location,
		dayOfWeek: row.dayOfWeek,
		startPeriod: row.startPeriod,
		endPeriod: row.endPeriod,
		weeks: parseWeeksCsv(row.weeksCsv),
		remark: row.remark
	};
}

export function timetableToRow(timetable: Timetable): TimetableRow {
	const importMetadata = timetable.importMetadata
		? timetable.importMetadata
		: { source: 'UNKNOWN' };

	return {
		id: timetable.id,
		name: normalizeTimetableName(timetable.name),
		createdAt: timetable.createdAt,
		updatedAt: timetable.updatedAt,
		configJson: encodeTimetableConfig(
			timetable.academicConfig,
			importMetadata,
			timetable.viewPrefs,
			timetable.customMetadata
		)
	};
}

export function timetableFromRow(row: TimetableRow, courses: CourseRow[]): Timetable {
	const config = decodeTimetableConfig(row.configJson);
	return {
		schemaVersion: config.schemaVersion,
		id: row.id,
		name: normalizeTimetableName(row.name),
		createdAt: row.createdAt,
		updatedAt: row.updatedAt,
		courses: courses.map(courseFromRow),
		academicConfig: config.academicConfig,
		importMetadata: config.importMetadata,
		viewPrefs: config.viewPrefs,
		...(config.customMetadata ? { customMetadata: config.customMetadata } : {})
	};
}
