import { AppError } from '@chronos/core';
import { isCasError } from '@cqut-openproject/cas-sdk';

const TRANSIENT_NETWORK_CODES = new Set([
	'UND_ERR_CONNECT_TIMEOUT',
	'UND_ERR_SOCKET',
	'UND_ERR_HEADERS_TIMEOUT',
	'UND_ERR_BODY_TIMEOUT',
	'ETIMEDOUT',
	'ECONNRESET',
	'ECONNREFUSED',
	'EHOSTUNREACH',
	'ENETUNREACH',
	'EAI_AGAIN'
]);

const NETWORK_CODES = new Set([
	...TRANSIENT_NETWORK_CODES,
	'ENOTFOUND',
	'ERR_TLS_CERT_ALTNAME_INVALID',
	'CERT_HAS_EXPIRED',
	'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
	'DEPTH_ZERO_SELF_SIGNED_CERT'
]);

const FETCH_TYPE_ERROR_MESSAGES = new Set([
	'fetch failed',
	'Failed to fetch',
	'Network request failed',
	'Load failed',
	'terminated'
]);

const asRecord = (e: unknown): Record<string, unknown> | undefined =>
	e && typeof e === 'object' ? (e as Record<string, unknown>) : undefined;

function* errorChain(error: unknown): Generator<Record<string, unknown>> {
	const seen = new Set<unknown>();
	for (let rec = asRecord(error); rec && !seen.has(rec); rec = asRecord(rec.cause)) {
		seen.add(rec);
		yield rec;
	}
}

export function isKnownNetworkError(error: unknown): boolean {
	const rec = asRecord(error);
	if (!rec) return false;
	if (rec.name === 'AbortError' || rec.name === 'TimeoutError') return true;
	if (typeof rec.code === 'string' && NETWORK_CODES.has(rec.code)) return true;
	if (error instanceof TypeError && FETCH_TYPE_ERROR_MESSAGES.has(error.message)) {
		return rec.cause ? isKnownNetworkError(rec.cause) : error.message !== 'terminated';
	}
	return false;
}

export function isTransientNetworkError(error: unknown): boolean {
	if (!isKnownNetworkError(error)) return false;
	for (const rec of errorChain(error)) {
		if (rec.name === 'TimeoutError') return true;
		if (typeof rec.code === 'string' && TRANSIENT_NETWORK_CODES.has(rec.code)) return true;
	}
	return false;
}

const isTimeoutError = (error: unknown): boolean => {
	for (const rec of errorChain(error)) {
		if (
			rec.name === 'AbortError' ||
			rec.name === 'TimeoutError' ||
			rec.code === 'ETIMEDOUT' ||
			rec.code === 'UND_ERR_CONNECT_TIMEOUT'
		)
			return true;
	}
	return false;
};

export function logUpstreamError(step: string, error: unknown): void {
	const parts = [`step=${step}`];
	for (const rec of errorChain(error)) {
		if (typeof rec.name === 'string') parts.push(`name=${rec.name}`);
		if (typeof rec.code === 'string') parts.push(`code=${rec.code}`);
		if (typeof rec.stack === 'string') {
			const frames = rec.stack.split('\n').filter((line) => /^\s+at /.test(line));
			if (frames.length)
				parts.push(frames.join('\n').replace(/https?:\/\/[^\s)]+/g, '[upstream-url]'));
		}
	}
	console.error('[source-cqut]', parts.join(' '));
}

export function toUpstreamNetworkError(
	error: unknown,
	step: string,
	parentSignal?: AbortSignal
): AppError {
	if (isCasError(error)) {
		const cause = asRecord(error)?.cause;
		if (error.kind === 'NETWORK_ERROR' && cause && !isKnownNetworkError(cause)) throw cause;
		if (!['NETWORK_ERROR', 'TIMEOUT', 'ABORTED', 'UPSTREAM_ERROR'].includes(error.kind))
			throw error;
	} else if (!isKnownNetworkError(error)) {
		throw error;
	}
	logUpstreamError(step, error);
	if (parentSignal?.aborted)
		return AppError.network(`在线课表导入超时（${step}），请稍后重试`, error);
	return AppError.network(`${step}${isTimeoutError(error) ? '超时' : '失败'}，请稍后重试`, error);
}
