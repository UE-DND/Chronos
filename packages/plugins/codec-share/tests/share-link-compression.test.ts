import { describe, expect, it } from 'vite-plus/test';
import { bytesToBase64Url, deflateRaw } from '@chronos/codec-kit';
import { decodeSharePayload, SHARE_LINK_PREFIX } from '../src/share-link';

describe('share-link-compression', () => {
	it('rejects decompressed output beyond the safety cap', async () => {
		const repetitive = new Uint8Array(300_000).fill(0x41);
		const payload = `${SHARE_LINK_PREFIX}${bytesToBase64Url(await deflateRaw(repetitive))}`;
		const result = await decodeSharePayload(payload);
		expect(result.ok).toBe(false);
	});
});
