import type { PeriodTime } from '@chronos/core';

export const CQUT_CAMPUSES = {
	liangjiang: { apiName: '两江校区' },
	huaxi: { apiName: '花溪校区' }
} as const;

export type CqutCampusId = keyof typeof CQUT_CAMPUSES;
export const CQUT_CAMPUS_IDS = Object.keys(CQUT_CAMPUSES) as CqutCampusId[];
export const DEFAULT_CQUT_CAMPUS_ID: CqutCampusId = 'liangjiang';

const toPeriods = (slots: readonly (readonly [string, string])[]): PeriodTime[] =>
	slots.map(([startTime, endTime], i) => ({ index: i + 1, startTime, endTime }));

export const CQUT_DEFAULT_CAMPUS_PERIOD_TIMES: Record<CqutCampusId, PeriodTime[]> = {
	huaxi: toPeriods([
		['08:20', '09:05'],
		['09:15', '10:00'],
		['10:20', '11:05'],
		['11:15', '12:00'],
		['14:00', '14:45'],
		['14:55', '15:40'],
		['16:00', '16:45'],
		['16:55', '17:40'],
		['19:00', '19:45'],
		['19:50', '20:35']
	]),
	liangjiang: toPeriods([
		['08:30', '09:15'],
		['09:25', '10:10'],
		['10:30', '11:15'],
		['11:25', '12:10'],
		['14:20', '15:05'],
		['15:15', '16:00'],
		['16:20', '17:05'],
		['17:15', '18:00'],
		['19:00', '19:45'],
		['19:50', '20:35']
	])
};

export const getCampusApiName = (id: CqutCampusId): string => CQUT_CAMPUSES[id].apiName;
export const isCqutCampusId = (value: string): value is CqutCampusId => value in CQUT_CAMPUSES;

export function resolveCampusIdFromApiName(value: string | null | undefined): CqutCampusId {
	const trimmed = value?.trim();
	if (!trimmed) return DEFAULT_CQUT_CAMPUS_ID;
	if (isCqutCampusId(trimmed)) return trimmed;
	return (
		CQUT_CAMPUS_IDS.find((id) => CQUT_CAMPUSES[id].apiName === trimmed) ?? DEFAULT_CQUT_CAMPUS_ID
	);
}
