import type { AppResult, PluginServerErrorKind, PluginServerResponse } from '@chronos/core';
import { pluginServerError, pluginServerSuccess } from '@chronos/core';
import { z } from 'zod';
import type { CqutSession } from './cqut-session';
import { logUpstreamError } from './upstream-error';
import {
	fetchCqutSchedule,
	type FetchCqutScheduleInput,
	type FetchCqutScheduleResult
} from './fetch-schedule';

const previewRequestSchema = z.object({
	account: z.string().optional(),
	password: z.string().optional()
});

export interface PreviewRequestBody {
	account?: string;
	password?: string;
}

export interface ExecutePreviewOptions {
	signal?: AbortSignal;
	timeoutMs?: number;
}

export async function executeCqutPreview(
	payload: unknown,
	sessionFactory: () => CqutSession | Promise<CqutSession>,
	fetchSchedule: (
		session: CqutSession,
		input: FetchCqutScheduleInput
	) => Promise<AppResult<FetchCqutScheduleResult>> = fetchCqutSchedule,
	options?: ExecutePreviewOptions
): Promise<PluginServerResponse<FetchCqutScheduleResult>> {
	const parsed = previewRequestSchema.safeParse(payload);
	if (!parsed.success) return pluginServerError('DataFormat', '请求格式错误');
	const account = parsed.data.account?.trim() ?? '';
	const password = parsed.data.password?.trim() ?? '';
	if (!account || !password) return pluginServerError('Validation', '账号和密码不能为空');

	let session: CqutSession | undefined;
	try {
		session = await sessionFactory();
		const result = await fetchSchedule(session, {
			account,
			password,
			signal: options?.signal,
			timeoutMs: options?.timeoutMs
		});
		if (result.ok) return pluginServerSuccess(result.value);
		const wireKind: PluginServerErrorKind =
			result.error.kind === 'Security' || result.error.kind === 'Unknown'
				? 'Upstream'
				: result.error.kind;
		return pluginServerError(wireKind, result.error.message);
	} catch (error) {
		logUpstreamError('在线课表导入处理', error);
		return pluginServerError('Upstream', '在线课表导入失败，请稍后重试');
	} finally {
		try {
			await session?.dispose();
		} catch (error) {
			logUpstreamError('清理在线课表导入会话', error);
		}
	}
}
