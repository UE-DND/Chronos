import { createHash } from 'node:crypto';
import { vi, type Mock } from 'vite-plus/test';
import type { HttpRequestOptions, HttpResponse, PluginManifest } from '@chronos/core';
import { createMockEnv, makeHttpResponse } from '@chronos/core/test-utils';

export type HttpMock = Mock<(url: string, options?: HttpRequestOptions) => Promise<HttpResponse>>;

export const SAMPLE_PLUGIN_BUNDLE = `
export default {
  id: 'test-plugin',
  name: function () { return 'Test'; },
  version: '1.0.0',
  apply: function (ctx) {
    ctx.registerSlot('mine.item', {
      id: 'test-item',
      sectionId: 'app-support',
      title: function () { return 'Test'; },
      href: '/test',
      order: 1
    });
  }
};
`;

export async function nodeSha256(data: string): Promise<string> {
	return createHash('sha256').update(data).digest('hex');
}

export function createOfficialPluginMockEnv(httpRequest: HttpMock = vi.fn()) {
	const mock = createMockEnv({
		platform: 'node',
		http: { request: httpRequest },
		runtime: { sha256: nodeSha256 }
	});
	return { ...mock, httpRequest };
}

export function makeOfficialManifest(
	id: string,
	overrides: Partial<PluginManifest> = {}
): PluginManifest {
	return {
		id,
		name: { 'zh-cn': id, en: id },
		version: '1.0.0',
		description: { 'zh-cn': `Description of ${id}`, en: `Description of ${id}` },
		author: 'Test Author',
		type: 'tool',
		bundleFormat: 'esm',
		...overrides
	};
}

export { makeHttpResponse as httpResponse };
