import { HOST_BUILD } from '#lib/config/app-meta.ts';
import { resolve } from '$app/paths';
import { PLUGIN_PROXY_ENTRIES } from '#lib/boot/plugin-proxy-meta.generated.ts';
import type { HttpResponse, IHttpService } from '@chronos/core';
import { createRequestSignal } from '#lib/utils/abort-signal.ts';
import {
	parsePluginServerResponse,
	pluginServerErrorMessage,
	type PluginServerResponse
} from '@chronos/core';

function buildProxyResponse(
	proxyRes: Response,
	proxyData: PluginServerResponse<unknown>
): HttpResponse {
	if (!proxyRes.ok || !proxyData.ok) {
		return {
			status: proxyRes.status === 200 ? 502 : proxyRes.status,
			statusText: pluginServerErrorMessage(proxyData) ?? 'Plugin upstream connection failed',
			headers: {},
			ok: false,
			text: async () => JSON.stringify(proxyData),
			json: async <T>() => proxyData as T,
			bytes: async () => new Uint8Array()
		};
	}

	const payload = proxyData.payload ?? {};
	const payloadStr = JSON.stringify(payload);
	return {
		status: 200,
		statusText: 'OK',
		headers: { 'Content-Type': 'application/json' },
		ok: true,
		text: async () => payloadStr,
		json: async <T>() => payload as T,
		bytes: async () => new TextEncoder().encode(payloadStr)
	};
}

/** Adds explicit plugin upstream proxy routing to the host catch-all API. */
export class PluginProxyHttpAdapter implements IHttpService {
	constructor(private readonly inner: IHttpService) {}
	supportsPluginServer(pluginId: string, action: string): boolean {
		return PLUGIN_PROXY_ENTRIES.some(
			(entry) => entry.pluginId === pluginId && entry.action === action
		);
	}

	async request(url: string, options?: Parameters<IHttpService['request']>[1]) {
		return this.inner.request(url, options);
	}

	async proxy(
		pluginId: string,
		action: string,
		payload: unknown,
		options?: { timeoutMs?: number; signal?: AbortSignal }
	): Promise<HttpResponse> {
		if (typeof window === 'undefined') {
			throw new Error('Plugin proxy is only available in the browser');
		}
		const reqSignal = createRequestSignal(options);
		try {
			const proxyRes = await fetch(
				resolve('') +
					`api/plugins/${encodeURIComponent(pluginId)}/${action.split('/').map(encodeURIComponent).join('/')}`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'X-Chronos-Version': HOST_BUILD.version,
						'X-Chronos-Profile': HOST_BUILD.profileId
					},
					body: JSON.stringify(payload),
					signal: reqSignal.signal
				}
			);
			if (proxyRes.status === 426) window.dispatchEvent(new CustomEvent('chronos-update-required'));
			return buildProxyResponse(proxyRes, parsePluginServerResponse(await proxyRes.json()));
		} finally {
			reqSignal.dispose();
		}
	}
}
