import type { ReadonlyTimetable, Timetable } from '@chronos/core';
import { normalizeTimetableName } from '@chronos/core';
import {
	appendCrc32,
	base64UrlToBytes,
	bytesToBase64Url,
	DecompressionTooLargeError,
	deflateRaw,
	inflateRaw,
	verifyAndStripCrc32
} from '@chronos/codec-kit';
import {
	decodeBinaryToTimetable,
	encodeTimetableToBinary,
	ShareBinaryDecodeError
} from './chronos-share-binary';
import { SHARE_CODEC_MESSAGES } from '../messages';

export const SHARE_LINK_VERSION = 1;
export const SHARE_LINK_PREFIX = `${SHARE_LINK_VERSION}.`;
/** Upper bound for encoded share payloads (worst legit timetable encodes to ~10K chars). */
const MAX_SHARE_PAYLOAD_CHARS = 65_536;
const MAX_SHARE_DECOMPRESSED_BYTES = 262_144;

const DEFAULT_SHARE_LABELS = SHARE_CODEC_MESSAGES['zh-cn'];

export type ShareDecodeLabels = Record<
	'share.error.corrupted' | 'share.error.unsupported' | 'share.error.parseFailed',
	string
>;

export type ShareClipboardLabels = Record<
	'share.clipboard.unnamed' | 'share.clipboard.template',
	string
>;

export type ShareLinkResult<T> = { ok: true; value: T } | { ok: false; errorMessage: string };

export async function encodeSharePayload(timetable: ReadonlyTimetable): Promise<string> {
	const binary = appendCrc32(encodeTimetableToBinary(timetable));
	return `${SHARE_LINK_PREFIX}${bytesToBase64Url(await deflateRaw(binary))}`;
}

export async function decodeSharePayload(
	payload: string,
	labels: ShareDecodeLabels = DEFAULT_SHARE_LABELS
): Promise<ShareLinkResult<Timetable>> {
	const normalized = payload.trim();
	if (normalized.length > MAX_SHARE_PAYLOAD_CHARS)
		return { ok: false, errorMessage: labels['share.error.corrupted'] };
	if (!normalized.startsWith(SHARE_LINK_PREFIX))
		return { ok: false, errorMessage: labels['share.error.unsupported'] };

	try {
		const compressed = base64UrlToBytes(normalized.slice(SHARE_LINK_PREFIX.length));
		const decompressed = await inflateRaw(compressed, MAX_SHARE_DECOMPRESSED_BYTES);
		const verified = verifyAndStripCrc32(decompressed);
		if (!verified) throw new ShareBinaryDecodeError('checksum mismatch');
		return { ok: true, value: decodeBinaryToTimetable(verified) };
	} catch (error) {
		if (error instanceof DecompressionTooLargeError)
			return { ok: false, errorMessage: labels['share.error.corrupted'] };
		const errorMessage =
			error instanceof ShareBinaryDecodeError
				? error.message === 'checksum mismatch'
					? labels['share.error.corrupted']
					: error.message
				: error instanceof Error
					? error.message
					: labels['share.error.parseFailed'];
		return { ok: false, errorMessage };
	}
}

export async function encodeShareLink(
	timetable: ReadonlyTimetable,
	importUrl: string
): Promise<string> {
	const url = new URL(importUrl);
	url.hash = await encodeSharePayload(timetable);
	return url.href;
}

export function formatShareClipboardText(
	timetableName: string,
	link: string,
	labels: ShareClipboardLabels = DEFAULT_SHARE_LABELS
): string {
	const name = timetableName.trim()
		? normalizeTimetableName(timetableName)
		: labels['share.clipboard.unnamed'];
	return labels['share.clipboard.template'].replace('{name}', name).replace('{link}', link);
}

export async function estimateShareLinkLength(
	timetable: ReadonlyTimetable,
	importUrl: string | null
): Promise<number> {
	return (
		importUrl === null
			? await encodeSharePayload(timetable)
			: await encodeShareLink(timetable, importUrl)
	).length;
}

/** Drops trailing chat-app punctuation (e.g. 。, ., )) while preserving base64url payloads. */
const stripTail = (candidate: string): string => candidate.replace(/[^A-Za-z0-9\-_]+$/, '');

function tryDecodeURIComponent(value: string): string {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}

function normalizeSharePayload(candidate: string, decode = true): string | null {
	const firstToken = candidate.trim().split(/\s/)[0] ?? '';
	const payload = stripTail(decode ? tryDecodeURIComponent(firstToken) : firstToken);
	return payload.startsWith(SHARE_LINK_PREFIX) ? payload : null;
}

export function extractSharePayloadFromLocation(
	location: Pick<Location, 'hash' | 'search'>
): string | null {
	const hash = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
	const fromHash = normalizeSharePayload(hash);
	if (fromHash) return fromHash;
	const queryPayload = new URLSearchParams(location.search).get('d');
	// URLSearchParams already percent-decodes: strip only, never decode twice.
	return queryPayload ? normalizeSharePayload(queryPayload, false) : null;
}

function extractSharePayloadFromUrlString(value: string): string | null {
	const trimmed = value.trim();
	try {
		return extractSharePayloadFromLocation(new URL(trimmed));
	} catch {
		const hashIndex = trimmed.indexOf('#');
		return hashIndex >= 0 ? normalizeSharePayload(trimmed.slice(hashIndex + 1)) : null;
	}
}

export function extractSharePayloadFromText(text: string): string | null {
	const trimmed = text.trim();
	const direct = normalizeSharePayload(trimmed);
	if (direct) return direct;
	for (const line of trimmed.split(/\r?\n/)) {
		const match = line.trim().match(/https?:\/\/\S+/);
		if (!match) continue;
		const fromLine = extractSharePayloadFromUrlString(match[0]);
		if (fromLine) return fromLine;
	}
	return extractSharePayloadFromUrlString(trimmed);
}
