import type { HostPlatformAdapter } from './host-platform';
import {
	createWebClassNotifications,
	initWebClassNotificationLinks
} from './web-class-notifications';

export function getBootPlatformAdapter(): HostPlatformAdapter {
	return {
		id: 'web',
		isNative: false,
		platformType: 'web',
		supportsPwaInstall: true,
		shouldShowInstallGuide: true,
		classNotifications: createWebClassNotifications(),
		init: initWebClassNotificationLinks,
		getUpdateAction() {
			return {
				mode: 'service-worker',
				canApplyInApp: true,
				actionLabelKey: 'about.update.install',
				async applyUpdate(_release, options) {
					const { applyUpdateAndReload } = await import('../client/pwa-sw');
					await applyUpdateAndReload(options);
				}
			};
		}
	};
}
