import type { ChronosProfile, SelectedAndroidUpdate } from '@chronos/core';
import { HOST_BUILD } from '../../web/src/lib/config/app-meta';
import { resolveActiveProfile } from '../../web/src/lib/boot/profile-registry';

export interface HostPluginUpdateTarget {
	host: SelectedAndroidUpdate['host'];
	pluginCatalogUrl: string;
}

export function codedError(code: string, message: string, cause?: unknown): Error {
	return Object.assign(new Error(message, cause === undefined ? undefined : { cause }), { code });
}

export async function getMobilePluginService() {
	const { getOfficialPluginService } = await import('../../web/src/lib/services/app-engine');
	return getOfficialPluginService();
}

export async function prepareMobileUpdatePlugins(
	target: HostPluginUpdateTarget,
	onProgress: (percent: number) => void,
	signal: AbortSignal
): Promise<string> {
	const { ensureEngineFullyReady, getOfficialPluginService } =
		await import('../../web/src/lib/services/app-engine');
	await ensureEngineFullyReady();
	signal.throwIfAborted();
	const profile: ChronosProfile = resolveActiveProfile();
	return getOfficialPluginService().prepareHostUpdate(
		{
			host: target.host,
			pluginCatalogUrl: target.pluginCatalogUrl,
			requiredPluginIds: profile.preinstall.map(({ id }) => id)
		},
		onProgress,
		{ signal }
	);
}

export async function cancelMobilePluginPreparation(token: string, tag: string): Promise<void> {
	try {
		const service = await getMobilePluginService();
		await service.cancelHostPreparation(token);
	} catch (error) {
		console.error(`[${tag}] Could not cancel plugin preparation:`, error);
	}
}

export async function cleanupStalePreparedUpdate(
	shouldKeep?: (prepared: { token: string; target: { buildId: string } }) => boolean
): Promise<void> {
	const service = await getMobilePluginService();
	await service.installationStore.load();
	const prepared = service.installationStore.prepared;
	if (!prepared || prepared.target.buildId === HOST_BUILD.buildId) return;
	if (shouldKeep?.(prepared)) return;
	await service.cancelHostPreparation(prepared.token);
}
