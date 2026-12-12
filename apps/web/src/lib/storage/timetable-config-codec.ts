import type { AcademicConfig, PeriodTime, TimetableViewPrefs } from '@chronos/core';
import type { TimetableConfig, TimetableImportMetadata } from '#lib/models/timetable.ts';

const SCHEMA_VERSION = 1;

export function encodeTimetableConfig(
	academicConfig: AcademicConfig,
	importMetadata: TimetableImportMetadata,
	viewPrefs: TimetableViewPrefs,
	customMetadata?: Record<string, unknown>
): string {
	return JSON.stringify({
		schemaVersion: SCHEMA_VERSION,
		academicConfig,
		importMetadata,
		viewPrefs,
		...(customMetadata ? { customMetadata } : {})
	});
}

function asRecord(v: unknown): Record<string, unknown> {
	if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new Error('expected object');
	return v as Record<string, unknown>;
}
const asInt = (v: unknown): number => {
	if (typeof v === 'number' && Number.isInteger(v)) return v;
	throw new Error('expected integer');
};
const asStr = (v: unknown): string => {
	if (typeof v === 'string') return v;
	throw new Error('expected string');
};
const asBool = (v: unknown): boolean => {
	if (typeof v === 'boolean') return v;
	throw new Error('expected boolean');
};

export function decodeTimetableConfig(configJson: string): TimetableConfig {
	const record = asRecord(JSON.parse(configJson));
	if (record.schemaVersion !== SCHEMA_VERSION) throw new Error('unsupported timetable schema');
	const ac = asRecord(record.academicConfig);
	if (!Array.isArray(ac.periodTimes)) throw new Error('expected array');
	const periodTimes: PeriodTime[] = ac.periodTimes.map((raw) => {
		const p = asRecord(raw);
		return { index: asInt(p.index), startTime: asStr(p.startTime), endTime: asStr(p.endTime) };
	});
	const im = asRecord(record.importMetadata);
	const rawCampusId = im.campusId === undefined ? undefined : asStr(im.campusId);
	const source = asStr(im.source).trim() || 'UNKNOWN';
	const campusId = rawCampusId?.trim();
	const vp = asRecord(record.viewPrefs);
	const customMetadata =
		record.customMetadata === undefined ? undefined : asRecord(record.customMetadata);
	return {
		schemaVersion: SCHEMA_VERSION,
		academicConfig: {
			termStartDate: asStr(ac.termStartDate),
			startWeek: asInt(ac.startWeek),
			endWeek: asInt(ac.endWeek),
			periodTimes
		},
		importMetadata: campusId ? { source, campusId } : { source },
		viewPrefs: {
			showSaturday: asBool(vp.showSaturday),
			showSunday: asBool(vp.showSunday),
			showNonCurrentWeekCourses: asBool(vp.showNonCurrentWeekCourses)
		},
		...(customMetadata ? { customMetadata } : {})
	};
}
