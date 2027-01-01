import { ensurePwaSwRegistered } from '#lib/client/pwa-sw.ts';
import { initAppUpdateUx } from '#lib/client/app-update-ux.svelte.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';
import { detectSystemAppLocale } from '#lib/i18n/locale-sync.ts';
import { preloadHostLocaleMessages } from '#lib/i18n/host-messages/loader.ts';
import '#lib/client/pwa-install.svelte.ts';

preloadHostLocaleMessages(detectSystemAppLocale());
if (getHostPlatform().getUpdateAction?.().mode === 'service-worker') ensurePwaSwRegistered();
initAppUpdateUx();
