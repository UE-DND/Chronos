import { AppError, failure, success, type AppResult, type PeriodTime } from '@chronos/core';
import { z } from 'zod';
import {
	CQUT_CAMPUS_IDS,
	getCampusApiName,
	resolveCampusIdFromApiName,
	type CqutCampusId
} from '../campus-period-times';
import { GET_CAMPUS_TIME_INFO_URL, GET_USER_INFO_URL, JSON_MEDIA_TYPE } from './config';
import type { CqutSession } from './cqut-session';
import { requestJsonStep } from './http-client';

const campusTimeRowsSchema = z.array(
	z.object({
		campusName: z.string(),
		sessionNum: z.number(),
		startTime: z.string(),
		endTime: z.string()
	})
);

const userCampusSchema = z.object({
	data: z
		.object({ userCustomSetting: z.object({ campusName: z.string().optional() }).optional() })
		.optional(),
	userCustomSetting: z.object({ campusName: z.string().optional() }).optional()
});

export interface CampusTimeFetchOverrides {
	getUserInfoUrl?: string;
	getCampusTimeInfoUrl?: string;
}

export interface CampusTimesForImport {
	campusId: CqutCampusId;
	campusPeriodTimes: Record<CqutCampusId, PeriodTime[]>;
}

export async function fetchUserCampusName(
	session: CqutSession,
	signal?: AbortSignal,
	overrides?: CampusTimeFetchOverrides
): Promise<AppResult<CqutCampusId>> {
	const json = await requestJsonStep(
		session,
		overrides?.getUserInfoUrl ?? GET_USER_INFO_URL,
		{ method: 'POST', headers: { 'Content-Type': JSON_MEDIA_TYPE }, body: '{}' },
		{ signal },
		'获取用户校区信息',
		'用户信息响应格式错误'
	);
	if (!json.ok) return json;
	const parsed = userCampusSchema.safeParse(json.value);
	const campusName = parsed.success
		? (parsed.data.data?.userCustomSetting?.campusName ??
			parsed.data.userCustomSetting?.campusName ??
			null)
		: null;
	return success(resolveCampusIdFromApiName(campusName));
}

export async function fetchCampusTimeInfo(
	session: CqutSession,
	campusId: CqutCampusId,
	signal?: AbortSignal,
	overrides?: CampusTimeFetchOverrides
): Promise<AppResult<PeriodTime[]>> {
	const json = await requestJsonStep(
		session,
		overrides?.getCampusTimeInfoUrl ?? GET_CAMPUS_TIME_INFO_URL,
		{
			method: 'POST',
			headers: { 'Content-Type': JSON_MEDIA_TYPE },
			body: JSON.stringify({ campusName: getCampusApiName(campusId) })
		},
		{ signal },
		'获取校区节次时间',
		'校区节次时间响应格式错误'
	);
	if (!json.ok) return json;
	const parsed = campusTimeRowsSchema.safeParse(json.value);
	if (!parsed.success) return failure(AppError.dataFormat('校区节次时间响应格式错误'));
	if (parsed.data.length === 0) return failure(AppError.dataFormat('校区节次时间为空'));
	return success(
		[...parsed.data]
			.sort((a, b) => a.sessionNum - b.sessionNum)
			.map(({ sessionNum: index, startTime, endTime }) => ({ index, startTime, endTime }))
	);
}

export async function fetchCampusTimesForImport(
	session: CqutSession,
	signal?: AbortSignal
): Promise<AppResult<CampusTimesForImport>> {
	const campusIdResult = await fetchUserCampusName(session, signal);
	if (!campusIdResult.ok) return campusIdResult;
	const results = await Promise.all(
		CQUT_CAMPUS_IDS.map(
			async (campusId) => [campusId, await fetchCampusTimeInfo(session, campusId, signal)] as const
		)
	);
	const campusPeriodTimes = {} as Record<CqutCampusId, PeriodTime[]>;
	for (const [campusId, result] of results) {
		if (!result.ok) return result;
		campusPeriodTimes[campusId] = result.value;
	}
	return success({ campusId: campusIdResult.value, campusPeriodTimes });
}
