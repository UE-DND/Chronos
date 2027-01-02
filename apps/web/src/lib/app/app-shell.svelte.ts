import { createClassNotificationsController } from '#lib/platform/class-notifications.svelte.ts';
import { getHostPlatform } from '#lib/platform/host-platform.ts';
import { createAppearance } from '#lib/appearance/appearance.svelte.ts';
import {
	coordinateAppearance,
	canUseWallpaperColors
} from '#lib/appearance/appearance-coordinator.ts';
import { createWallpaperController } from '#lib/wallpaper/wallpaper-controller.svelte.ts';
import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
import { pwaInstallController } from '#lib/client/pwa-install.svelte.ts';
import {
	ensureEngineFullyReady,
	getAppController,
	getAppEngine,
	getOfficialPluginService,
	getSharedCoursePaletteRef,
	notifyCoursePaletteChanged,
	resetAppToInitialState
} from '#lib/services/app-engine.ts';
import {
	type CapsuleCornerStyle,
	type ThemeMode,
	type TimetableLayoutMode,
	type UserPreferences
} from '@chronos/core';
import { applyReduceMotionClass } from '@chronos/ui-kit/motion/motion.ts';
import { applyFontSizeScale } from '@chronos/ui-kit/theme/font-size.svelte.ts';
import type { FontSizeScale } from '@chronos/core';
import { untrack } from 'svelte';
import { setAnalyticsCollectionEnabled } from '#lib/client/analytics.ts';

function resolveDark(themeMode: ThemeMode, systemPrefersDark: boolean): boolean {
	if (themeMode === 'dark') return true;
	if (themeMode === 'light') return false;
	return systemPrefersDark;
}

export function createAppShell() {
	let initialized = $state(false);
	let systemPrefersDark = $state(false);
	let fontSizePreview = $state<FontSizeScale | null>(null);
	let compactLandscape = $state(false);
	let mediaQueryCleanup: (() => void) | null = null;
	let landscapeQueryCleanup: (() => void) | null = null;
	let disposeAppearanceEffects: (() => void) | null = null;
	const wallpaper = createWallpaperController();
	const wallpaperUri = $derived(wallpaper.state.uri);
	const appearance = createAppearance(getSharedCoursePaletteRef(), notifyCoursePaletteChanged);
	const controller = getAppController();
	const engine = getAppEngine();
	async function waitForCalendarProviders() {
		await ensureEngineFullyReady();
		await getOfficialPluginService().waitForSettled();
	}
	let notificationsDisposed = false;
	let classNotifications = $state.raw(
		createClassNotificationsController(
			engine,
			getHostPlatform().classNotifications,
			waitForCalendarProviders
		)
	);

	const themeMode = $derived(controller.userPreferences.themeMode);
	const isDark = $derived(resolveDark(themeMode, systemPrefersDark));
	const effectiveTimetableLayoutMode = $derived<TimetableLayoutMode>(
		compactLandscape ? 'fixed' : controller.userPreferences.timetableLayoutMode
	);

	const hasWallpaper = $derived(Boolean(wallpaperUri));

	const wallpaperColorsAvailable = $derived.by(() => {
		const _slotVersion = controller.slotVersion;
		return (
			canUseWallpaperColors(
				engine,
				controller.activeThemeId,
				controller.userPreferences.wallpaperSource
			) === true
		);
	});

	function init() {
		initialized = true;
		if (notificationsDisposed) {
			classNotifications = createClassNotificationsController(
				engine,
				getHostPlatform().classNotifications,
				waitForCalendarProviders
			);
			notificationsDisposed = false;
		}
		if (typeof window !== 'undefined' && !mediaQueryCleanup) {
			const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
			systemPrefersDark = mediaQuery.matches;
			const onChange = (event: MediaQueryListEvent) => {
				systemPrefersDark = event.matches;
			};
			mediaQuery.addEventListener('change', onChange);
			mediaQueryCleanup = () => mediaQuery.removeEventListener('change', onChange);
		}
		if (typeof window !== 'undefined' && !landscapeQueryCleanup) {
			const mediaQuery = window.matchMedia('(orientation: landscape) and (max-height: 500px)');
			compactLandscape = mediaQuery.matches;
			const onChange = (event: MediaQueryListEvent) => {
				compactLandscape = event.matches;
			};
			mediaQuery.addEventListener('change', onChange);
			landscapeQueryCleanup = () => mediaQuery.removeEventListener('change', onChange);
		}

		wallpaper.init(() => engine.notify(hostT('wallpaper.screen.error.importFailed'), 'error'), {
			deferCustomWatch: controller.userPreferences.wallpaperSource !== 'custom'
		});

		disposeAppearanceEffects?.();
		disposeAppearanceEffects = $effect.root(() => {
			const coordinator = coordinateAppearance({
				engine,
				wallpaper,
				updatePreferences,
				onPreferenceError: () => controller.notify(hostT('wallpaper.settings.saveFailed'), 'error'),
				apply: ({ activeThemeId, theme, wallpaperColorEnabled }, signal) => {
					const dark = isDark;
					const mode = dark ? 'dark' : 'light';
					const themePaletteEntries =
						typeof theme?.paletteEntries === 'function'
							? theme.paletteEntries(mode)
							: (theme?.paletteEntries ?? null);
					return appearance.apply(
						{
							isDark: dark,
							wallpaperColorEnabled,
							wallpaperUri,
							activeThemeId,
							themePaletteEntries,
							theme
						},
						signal
					);
				}
			});

			$effect(() => {
				const _isDark = isDark;
				const _wallpaperUri = wallpaperUri;
				untrack(() => coordinator.refresh());
			});

			$effect(() => {
				applyFontSizeScale(fontSizePreview ?? controller.userPreferences.fontSizeScale);
			});
			$effect(() => {
				applyReduceMotionClass(controller.userPreferences.reduceMotionEnabled);
			});
			return () => coordinator.dispose();
		});
	}

	function destroy() {
		initialized = false;
		if (!notificationsDisposed) {
			notificationsDisposed = true;
			classNotifications.dispose();
		}
		mediaQueryCleanup?.();
		mediaQueryCleanup = null;
		landscapeQueryCleanup?.();
		landscapeQueryCleanup = null;
		wallpaper.destroy();
		appearance.destroy();
		disposeAppearanceEffects?.();
		disposeAppearanceEffects = null;
	}

	async function updatePreferences(patch: Partial<UserPreferences>) {
		const themeId = patch.visualThemeId ?? controller.activeThemeId;
		const source = patch.wallpaperSource ?? controller.userPreferences.wallpaperSource;
		const enabled = patch.wallpaperColorEnabled ?? controller.userPreferences.wallpaperColorEnabled;
		await controller.updatePreferences(
			enabled && canUseWallpaperColors(engine, themeId, source) === false
				? { ...patch, wallpaperColorEnabled: false }
				: patch
		);
	}

	async function setVisualTheme(themeId: string) {
		if (!engine.themes.isSelectable(themeId)) return;
		controller.setTheme(themeId);
		const theme = engine.themes.getTheme(themeId);
		const wallpaperSource =
			themeId !== engine.defaultThemeId && theme?.wallpaper ? 'theme' : 'none';
		await updatePreferences({ visualThemeId: themeId, wallpaperSource });
	}

	async function setWallpaperMaskEnabled(enabled: boolean) {
		await updatePreferences({ wallpaperMaskEnabled: enabled });
	}

	async function setThemeMode(mode: ThemeMode) {
		await updatePreferences({ themeMode: mode });
	}

	async function setTimetableLayoutMode(mode: TimetableLayoutMode) {
		if (compactLandscape && mode === 'compact') return;
		await updatePreferences({ timetableLayoutMode: mode });
	}

	async function setCapsuleCornerStyle(style: CapsuleCornerStyle) {
		await updatePreferences({ capsuleCornerStyle: style });
	}

	async function setHapticFeedbackEnabled(enabled: boolean) {
		await updatePreferences({ hapticFeedbackEnabled: enabled });
	}

	async function setReduceMotionEnabled(enabled: boolean) {
		await updatePreferences({ reduceMotionEnabled: enabled });
	}

	async function setPrepareReminderMinutes(minutes: number) {
		await updatePreferences({ prepareReminderMinutes: minutes });
	}

	async function setCurrentPeriodHighlightEnabled(enabled: boolean) {
		await updatePreferences({ currentPeriodHighlightEnabled: enabled });
	}

	async function setAnalyticsEnabled(enabled: boolean) {
		if (!enabled) setAnalyticsCollectionEnabled(false);
		await updatePreferences({ analyticsEnabled: enabled });
		if (enabled) setAnalyticsCollectionEnabled(true);
	}

	async function switchTimetable(id: string) {
		await controller.switchTimetable(id);
	}

	async function deleteTimetable(id: string) {
		return controller.deleteTimetable(id);
	}

	async function clearAllData() {
		return resetAppToInitialState(async () => {
			try {
				await classNotifications.clearData();
			} finally {
				pwaInstallController.resetInstalledFlag();
				pwaInstallController.dismiss({ track: false });
			}
		});
	}

	const shellState: {
		initialized: boolean;
		isDark: boolean;
		compactLandscape: boolean;
		effectiveTimetableLayoutMode: TimetableLayoutMode;
		hasWallpaper: boolean;
		wallpaperColorsAvailable: boolean;
		wallpaperMaskEnabled: boolean;
		wallpaperUri: string | null;
	} = {
		get initialized() {
			return initialized;
		},
		get isDark() {
			return isDark;
		},
		get compactLandscape() {
			return compactLandscape;
		},
		get effectiveTimetableLayoutMode() {
			return effectiveTimetableLayoutMode;
		},
		get hasWallpaper() {
			return hasWallpaper;
		},
		get wallpaperColorsAvailable() {
			return wallpaperColorsAvailable;
		},
		get wallpaperMaskEnabled() {
			return controller.userPreferences.wallpaperMaskEnabled;
		},
		get wallpaperUri() {
			return wallpaperUri;
		}
	};

	return {
		get state() {
			return shellState;
		},
		get appearance() {
			return appearance;
		},
		get controller() {
			return controller;
		},
		wallpaper,
		get classNotifications() {
			return classNotifications;
		},
		init,
		destroy,
		updatePreferences,
		setThemeMode,
		previewFontSizeScale: (scale: FontSizeScale | null) => {
			fontSizePreview = scale;
		},
		setFontSizeScale: (fontSizeScale: FontSizeScale) => updatePreferences({ fontSizeScale }),
		setVisualTheme,
		setWallpaperMaskEnabled,
		setTimetableLayoutMode,
		setCapsuleCornerStyle,
		setHapticFeedbackEnabled,
		setReduceMotionEnabled,
		setPrepareReminderMinutes,
		setCurrentPeriodHighlightEnabled,
		setAnalyticsEnabled,
		switchTimetable,
		deleteTimetable,
		clearAllData
	};
}

export type AppShellController = ReturnType<typeof createAppShell>;
