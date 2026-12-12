import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { pinnedIosIpaUrl, type SelectedIosUpdate } from '@chronos/core';
import type {
	HostUpdatePhase,
	PlatformUpdateAction
} from '../../web/src/lib/platform/host-platform';
import {
	cancelMobilePluginPreparation,
	cleanupStalePreparedUpdate,
	codedError,
	prepareMobileUpdatePlugins
} from './updater-shared';

interface PackageProgress {
	phase: 'downloading' | 'verifying';
	percent: number | null;
}

interface IosPackagePlugin {
	download(options: { url: string; sha256: string }): Promise<{ uri: string; sha256: string }>;
	cancel(): Promise<void>;
	addListener(
		name: 'progress',
		listener: (event: PackageProgress) => void
	): Promise<PluginListenerHandle>;
}

const iosPackage = () => registerPlugin<IosPackagePlugin>('ChronosIosPackage');

let verified: { sha256: string; uri: string } | undefined;
let applying: Promise<void> | undefined;
let active:
	| {
			token?: string;
			canceled: boolean;
			preparing: boolean;
			downloading: boolean;
			controller: AbortController;
	  }
	| undefined;
let lastProgress:
	| { phase: Exclude<HostUpdatePhase, 'restarting'>; percent: number | null }
	| undefined;

function errorCode(error: unknown): string {
	return typeof error === 'object' && error != null && 'code' in error ? String(error.code) : '';
}

function isCancelMessage(error: unknown): boolean {
	const message = (error instanceof Error ? error.message : String(error)).toLowerCase();
	return (
		message.includes('cancel') ||
		message.includes('abort') ||
		message.includes('dismiss') ||
		message.includes('-999')
	);
}

async function sharePackage(uri: string, filename: string): Promise<void> {
	try {
		await Share.share({ title: filename, url: uri, dialogTitle: filename });
	} catch (error) {
		if (isCancelMessage(error)) throw codedError('share_canceled', 'Share canceled', error);
		throw codedError('share_failed', 'Could not share the iOS package', error);
	}
}

const filenameFor = (update: SelectedIosUpdate) => update.ipaUrl.split('/').pop() || 'Chronos.ipa';

function reportProgress(
	onProgress: ((progress: { phase: HostUpdatePhase; percent: number | null }) => void) | undefined,
	phase: Exclude<HostUpdatePhase, 'restarting'>,
	percent: number | null
): void {
	lastProgress = { phase, percent };
	onProgress?.({ phase, percent });
}

async function downloadPackage(
	update: SelectedIosUpdate,
	onProgress?: (progress: { phase: HostUpdatePhase; percent: number | null }) => void
): Promise<void> {
	const expected = pinnedIosIpaUrl(
		update.host.profileId,
		update.host.version,
		update.release.tagName
	);
	if (update.ipaUrl !== expected)
		throw codedError('invalid_descriptor', 'iOS package URL is not pinned');
	if (verified?.sha256 === update.sha256) {
		try {
			await sharePackage(verified.uri, filenameFor(update));
			return;
		} catch (error) {
			// Keep the verified package only when the user dismissed the share sheet.
			if (errorCode(error) !== 'share_canceled') verified = undefined;
			throw error;
		}
	}

	const current = {
		token: undefined as string | undefined,
		canceled: false,
		preparing: true,
		downloading: false,
		controller: new AbortController()
	};
	active = current;
	try {
		reportProgress(onProgress, 'downloading', null);
		try {
			current.token = await prepareMobileUpdatePlugins(
				update,
				(percent) => reportProgress(onProgress, 'downloading', percent),
				current.controller.signal
			);
			if (current.canceled) {
				await cancelMobilePluginPreparation(current.token, 'iOS updater');
				current.token = undefined;
				throw codedError('download_canceled', 'Update canceled');
			}
		} catch (error) {
			if (errorCode(error) === 'download_canceled') throw error;
			if (current.canceled || isCancelMessage(error))
				throw codedError('download_canceled', 'Update canceled', error);
			throw codedError('plugin_prepare_failed', 'Could not prepare installed plugins', error);
		} finally {
			current.preparing = false;
		}

		const plugin = iosPackage();
		const handle = await plugin
			.addListener('progress', (event) =>
				reportProgress(
					onProgress,
					event.phase === 'verifying' ? 'verifying' : 'downloading',
					event.percent
				)
			)
			.catch((error: unknown) => {
				console.error('[iOS updater] Could not attach download progress listener:', error);
				return null;
			});
		let saved: { sha256: string; uri: string };
		try {
			if (current.canceled) throw codedError('download_canceled', 'Update canceled');
			reportProgress(onProgress, 'downloading', null);
			current.downloading = true;
			const result = await plugin.download({ url: update.ipaUrl, sha256: update.sha256 });
			if (result.sha256 !== update.sha256)
				throw codedError('integrity_mismatch', 'iOS package digest mismatch');
			saved = { sha256: result.sha256, uri: result.uri };
			verified = saved;
		} catch (error) {
			if (current.canceled || isCancelMessage(error))
				throw codedError('download_canceled', 'Update canceled', error);
			if (errorCode(error) === 'integrity_mismatch') throw error;
			const message = (error instanceof Error ? error.message : String(error)).toLowerCase();
			if (message.includes('integrity') || message.includes('digest') || message.includes('sha256'))
				throw codedError('integrity_mismatch', 'iOS package digest mismatch', error);
			throw codedError('download_failed', 'Could not download the iOS package', error);
		} finally {
			current.downloading = false;
			await handle?.remove().catch((error: unknown) => {
				console.error('[iOS updater] Could not remove download progress listener:', error);
			});
		}

		if (current.canceled) throw codedError('download_canceled', 'Update canceled');
		reportProgress(onProgress, 'installing', null);
		await sharePackage(saved.uri, filenameFor(update));
	} catch (error) {
		const code = errorCode(error);
		if (code !== 'share_canceled' && current.token) {
			await cancelMobilePluginPreparation(current.token, 'iOS updater');
		}
		if (code === 'share_failed') verified = undefined;
		if (code) throw error;
		throw codedError('download_failed', 'Could not download the iOS package', error);
	} finally {
		if (active === current) active = undefined;
		lastProgress = undefined;
	}
}

const idleState = async () => ({ phase: 'idle' as const, percent: null, canCancel: false });

export function createIosUpdateAction(): PlatformUpdateAction {
	return {
		mode: 'external-ipa',
		canApplyInApp: false,
		actionLabelKey: 'about.update.ios.download',
		async applyUpdate(release, options) {
			if (!release?.iosUpdate)
				throw codedError('invalid_descriptor', 'iOS update descriptor unavailable');
			if (!applying) {
				applying = downloadPackage(release.iosUpdate, options?.onProgress).finally(() => {
					applying = undefined;
				});
			}
			await applying;
		},
		native: {
			async getState() {
				if (applying && lastProgress && active)
					return {
						phase: lastProgress.phase,
						percent: lastProgress.percent,
						canCancel: (active.preparing || active.downloading) && !active.canceled
					};
				if (!applying && !verified) await cleanupStalePreparedUpdate();
				return idleState();
			},
			subscribe: async () => () => {},
			continueUpdate: idleState,
			async cancelUpdate() {
				const current = active;
				if (current) {
					current.canceled = true;
					current.controller.abort();
					await iosPackage()
						.cancel()
						.catch((error: unknown) => {
							console.error('[iOS updater] Could not cancel the package download:', error);
						});
					if (current.token) await cancelMobilePluginPreparation(current.token, 'iOS updater');
				}
				return { phase: 'canceled' as const, percent: null, canCancel: false };
			}
		}
	};
}
