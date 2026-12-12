import { appLocalStorage } from '#lib/storage/storage-namespace.ts';
import { trackEvent } from '#lib/client/analytics.ts';
import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';

const INSTALLED_DISPLAY_MODES = ['standalone', 'fullscreen', 'minimal-ui'] as const;
const PWA_DISPLAY_MODE_MEDIA_QUERIES = [...INSTALLED_DISPLAY_MODES, 'browser'] as const;
const SNOOZE_KEY = 'chronos:pwa-install-snoozed-until';
const INSTALLED_KEY = 'chronos:pwa-installed';
const APPINSTALLED_DEDUP_MS = 2000;
export const SNOOZE_DURATION_MS = 3 * 24 * 60 * 60 * 1000;

export function isPwaStandalone(): boolean {
	if (typeof window === 'undefined') return false;
	// @ts-expect-error iOS Safari
	if (window.navigator.standalone === true) return true;
	return INSTALLED_DISPLAY_MODES.some(
		(mode) => window.matchMedia(`(display-mode: ${mode})`).matches
	);
}

export interface PwaEnvironmentFlags {
	isStandalone: boolean;
	isIOS: boolean;
	isMacSafari: boolean;
}

export interface PwaEnvironmentInput {
	userAgent: string;
	platform?: string;
	brands?: { brand: string }[];
	maxTouchPoints: number;
	hasTouchStart: boolean;
}

export function detectPwaEnvironment(
	input: PwaEnvironmentInput,
	standalone = isPwaStandalone()
): PwaEnvironmentFlags {
	const { userAgent: ua, platform = '', brands, maxTouchPoints, hasTouchStart } = input;
	const isChromium =
		Boolean(brands?.some((b) => /Chrome|Chromium|Microsoft Edge|Brave/.test(b.brand))) ||
		(/Chrome|Chromium|Edg|OPR|Brave/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
	const isAndroid = platform === 'Android' || /Android/.test(ua);
	const isWindows = platform === 'Windows' || /Windows/.test(ua);
	const isMacUA = platform === 'macOS' || /Macintosh/.test(ua);
	const isRealIOS = platform === 'iOS' || /iPhone|iPod|iPad/.test(ua);
	const isIPadOS =
		isMacUA && (maxTouchPoints > 0 || hasTouchStart) && !isChromium && !isAndroid && !isWindows;
	const isIOS = (isRealIOS || isIPadOS) && !isChromium && !isAndroid && !isWindows;
	const isMacSafari =
		isMacUA && !isIOS && !isWindows && !isAndroid && /Safari/.test(ua) && !isChromium;
	return { isStandalone: standalone, isIOS, isMacSafari };
}

export function parseSnoozedUntil(raw: string | null): number | null {
	if (!raw) return null;
	const parsed = Number(raw);
	return Number.isFinite(parsed) ? parsed : null;
}

export function isInstallPromptSnoozed(snoozedUntil: number | null, now = Date.now()): boolean {
	return snoozedUntil !== null && now < snoozedUntil;
}

function safeStorage<T>(fn: () => T, fallback: T): T {
	try {
		return fn();
	} catch {
		return fallback;
	}
}

export class PWAInstallController {
	private deferredPrompt = $state<BeforeInstallPromptEvent | null>(null);
	installDialogOpen = $state(false);
	openInAppDialogOpen = $state(false);
	iosGuideOpen = $state(false);
	isStandalone = $state(false);
	isInstalledLocally = $state(false);
	isIOS = $state(false);
	isMacSafari = $state(false);
	canPrompt = $derived(this.deferredPrompt !== null);

	private installPromptGate: (() => boolean) | null = null;
	private dialogScheduled = false;
	private dialogTimer: ReturnType<typeof setTimeout> | null = null;
	private recheckTimers: ReturnType<typeof setTimeout>[] = [];
	private lastAppInstalledAt = 0;
	private cleanups: (() => void)[] = [];

	constructor() {
		if (typeof window === 'undefined') return;
		this.checkEnvironment();
		this.deferredPrompt = window.__chronosInstallPrompt ?? null;

		const onBeforeInstall = (event: Event) => {
			event.preventDefault();
			const prompt = event as BeforeInstallPromptEvent;
			window.__chronosInstallPrompt = prompt;
			this.deferredPrompt = prompt;
			this.tryScheduleInstallDialog();
		};
		const onAppInstalled = () => this.onAppInstalled();
		window.addEventListener('beforeinstallprompt', onBeforeInstall);
		window.addEventListener('appinstalled', onAppInstalled);
		this.cleanups.push(
			() => window.removeEventListener('beforeinstallprompt', onBeforeInstall),
			() => window.removeEventListener('appinstalled', onAppInstalled)
		);
		for (const mode of PWA_DISPLAY_MODE_MEDIA_QUERIES) {
			const mq = window.matchMedia(`(display-mode: ${mode})`);
			const onChange = () => this.checkEnvironment();
			mq.addEventListener('change', onChange);
			this.cleanups.push(() => mq.removeEventListener('change', onChange));
		}
	}

	checkEnvironment() {
		if (typeof window === 'undefined') return;
		if (!getHostPlatform().supportsPwaInstall) {
			this.isStandalone = true;
			this.isInstalledLocally = true;
			this.isIOS = false;
			this.isMacSafari = false;
			return;
		}
		const navData = window.navigator as Navigator & {
			userAgentData?: { platform?: string; brands?: { brand: string }[] };
		};
		const flags = detectPwaEnvironment({
			userAgent: window.navigator.userAgent,
			platform: navData.userAgentData?.platform,
			brands: navData.userAgentData?.brands,
			maxTouchPoints: window.navigator.maxTouchPoints,
			hasTouchStart: 'ontouchstart' in window
		});
		this.isStandalone = flags.isStandalone;
		this.isIOS = flags.isIOS;
		this.isMacSafari = flags.isMacSafari;
		if (this.isStandalone) {
			safeStorage(() => appLocalStorage().setItem(INSTALLED_KEY, '1'), undefined);
			this.isInstalledLocally = true;
		}
	}

	/** Detaches display-mode listeners and timers (teardown / tests). */
	dispose() {
		for (const cleanup of this.cleanups) cleanup();
		this.cleanups = [];
		this.cancelScheduledDialog();
		for (const timer of this.recheckTimers) clearTimeout(timer);
		this.recheckTimers = [];
	}

	/** Clears install-related local flags (e.g. on full data wipe). */
	resetInstalledFlag() {
		this.isInstalledLocally = false;
		safeStorage(() => appLocalStorage().removeItem(INSTALLED_KEY), undefined);
	}

	private clearDeferredPrompt() {
		this.deferredPrompt = null;
		if (typeof window !== 'undefined') window.__chronosInstallPrompt = null;
	}

	private onAppInstalled() {
		const now = Date.now();
		if (now - this.lastAppInstalledAt < APPINSTALLED_DEDUP_MS) return;
		this.lastAppInstalledAt = now;
		safeStorage(() => appLocalStorage().setItem(INSTALLED_KEY, '1'), undefined);
		this.isInstalledLocally = true;
		this.clearDeferredPrompt();
		this.checkEnvironment();
		if (this.isStandalone) return;
		for (const timer of this.recheckTimers) clearTimeout(timer);
		this.recheckTimers = [100, 500, 1000].map((ms) =>
			setTimeout(() => this.checkEnvironment(), ms)
		);
	}

	/** Whether the current browser can show a meaningful install entry. */
	canShowInstallEntry(): boolean {
		return (
			getHostPlatform().supportsPwaInstall &&
			(this.canPrompt || this.isIOS || this.isMacSafari || this.isInstalledLocally)
		);
	}

	tryScheduleInstallDialog() {
		const snoozedUntil = parseSnoozedUntil(
			safeStorage(() => appLocalStorage().getItem(SNOOZE_KEY), null)
		);
		if (
			this.dialogScheduled ||
			this.isStandalone ||
			isInstallPromptSnoozed(snoozedUntil) ||
			!this.canShowInstallEntry()
		) {
			return;
		}
		this.dialogScheduled = true;
		this.dialogTimer = setTimeout(() => {
			this.dialogTimer = null;
			if (this.isStandalone) return;
			if (this.installPromptGate?.()) {
				this.dialogScheduled = false;
				return;
			}
			if (this.isInstalledLocally) this.openInAppDialogOpen = true;
			else if (this.isIOS) this.iosGuideOpen = true;
			else this.installDialogOpen = true;
			trackEvent('pwa_install_prompt_show');
		}, 3000);
	}

	/** Cancels a pending auto-popup, e.g. because onboarding already covered install guidance. */
	cancelScheduledDialog() {
		if (this.dialogTimer) {
			clearTimeout(this.dialogTimer);
			this.dialogTimer = null;
		}
		this.dialogScheduled = false;
	}

	setInstallPromptGate(gate: () => boolean) {
		this.installPromptGate = gate;
	}

	async init(isActive: () => boolean = () => true) {
		if (typeof window === 'undefined' || !isActive()) return;
		this.checkEnvironment();
		if (this.isStandalone) return;
		if (safeStorage(() => appLocalStorage().getItem(INSTALLED_KEY), null) === '1') {
			this.isInstalledLocally = true;
		}
		this.tryScheduleInstallDialog();
	}

	async install(): Promise<boolean> {
		const prompt = this.deferredPrompt;
		if (!prompt) return false;
		try {
			await prompt.prompt();
			const choice = await prompt.userChoice;
			if (choice.outcome === 'accepted') {
				trackEvent('pwa_install_accept');
				this.installDialogOpen = false;
				return true;
			}
			trackEvent('pwa_install_dismiss');
			return false;
		} catch {
			return false;
		} finally {
			this.clearDeferredPrompt();
		}
	}

	private closeAllDialogs() {
		this.installDialogOpen = false;
		this.iosGuideOpen = false;
		this.openInAppDialogOpen = false;
	}

	openInApp() {
		this.openInAppDialogOpen = false;
		snackbarKey('pwa.openInApp.hint');
	}

	snoozeInstallPrompt() {
		trackEvent('pwa_install_snooze');
		safeStorage(
			() => appLocalStorage().setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DURATION_MS)),
			undefined
		);
		this.closeAllDialogs();
	}

	dismiss({ track = true }: { track?: boolean } = {}) {
		if (track) trackEvent('pwa_install_dismiss');
		this.closeAllDialogs();
	}
}

export const pwaInstallController = new PWAInstallController();
