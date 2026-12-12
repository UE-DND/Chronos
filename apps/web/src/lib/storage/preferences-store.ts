/** localStorage-backed user preference keys and read/write helpers for the web app. */
import type {
	AppLocale,
	CapsuleCornerStyle,
	ThemeMode,
	TimetableLayoutMode,
	UserPreferences,
	WallpaperSource
} from '@chronos/core';
import {
	CURRENT_PREFERENCES_SCHEMA_VERSION,
	DEFAULT_USER_PREFERENCES,
	PREFERENCE_STORAGE_KEYS,
	isFontSizeScale,
	isPrepareReminderMinutes
} from '@chronos/core';

const KEYS = PREFERENCE_STORAGE_KEYS;

function oneOf<T extends string>(
	raw: string | null,
	allowed: readonly T[],
	fallback: T,
	normalize = true
): T {
	const value = normalize ? raw?.trim().toLowerCase() : raw;
	return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

const boolBit = (fallback = false) => ({
	read: (raw: string | null) => (raw === null ? fallback : raw === '1'),
	write: (v: boolean) => (v ? '1' : '0')
});

const boolWord = (fallback = false) => ({
	read: (raw: string | null) => (raw === null ? fallback : raw === 'true'),
	write: (v: boolean) => String(v)
});

type PrefKey = Exclude<keyof UserPreferences, 'schemaVersion' | 'customMetadata'>;

const PREF_CODECS: {
	[K in PrefKey]: {
		key: string;
		read: (raw: string | null) => UserPreferences[K];
		write: (value: NonNullable<UserPreferences[K]>) => string;
		validate?: (value: unknown) => void;
	};
} = {
	themeMode: {
		key: KEYS.themeMode,
		read: (raw) => oneOf<ThemeMode>(raw, ['light', 'dark'], 'auto'),
		write: String
	},
	fontSizeScale: {
		key: KEYS.fontSizeScale,
		read: (raw) => {
			const v = raw === null ? undefined : Number(raw);
			return isFontSizeScale(v) ? v : DEFAULT_USER_PREFERENCES.fontSizeScale;
		},
		write: String,
		validate: (v) => {
			if (!isFontSizeScale(v)) throw new RangeError('fontSizeScale must be 0.9, 1, 1.15 or 1.3');
		}
	},
	timetableLayoutMode: {
		key: KEYS.timetableLayoutMode,
		read: (raw) =>
			oneOf<TimetableLayoutMode>(
				raw,
				['compact', 'fixed'],
				DEFAULT_USER_PREFERENCES.timetableLayoutMode
			),
		write: String
	},
	wallpaperSource: {
		key: KEYS.wallpaperSource,
		read: (raw) =>
			oneOf<WallpaperSource>(
				raw,
				['custom', 'none', 'theme'],
				DEFAULT_USER_PREFERENCES.wallpaperSource,
				false
			),
		write: String
	},
	wallpaperColorEnabled: { key: KEYS.wallpaperColorEnabled, ...boolWord(false) },
	wallpaperMaskEnabled: {
		key: KEYS.wallpaperMaskEnabled,
		...boolWord(DEFAULT_USER_PREFERENCES.wallpaperMaskEnabled)
	},
	capsuleCornerStyle: {
		key: KEYS.capsuleCornerStyle,
		read: (raw) =>
			oneOf<CapsuleCornerStyle>(
				raw,
				['rounded', 'sharp', 'pill'],
				DEFAULT_USER_PREFERENCES.capsuleCornerStyle
			),
		write: String
	},
	hapticFeedbackEnabled: {
		key: KEYS.hapticFeedbackEnabled,
		...boolBit(DEFAULT_USER_PREFERENCES.hapticFeedbackEnabled)
	},
	reduceMotionEnabled: { key: KEYS.reduceMotionEnabled, ...boolBit(false) },
	prepareReminderMinutes: {
		key: KEYS.prepareReminderMinutes,
		read: (raw) => {
			const v = raw === null ? undefined : Number(raw);
			return isPrepareReminderMinutes(v) ? v : DEFAULT_USER_PREFERENCES.prepareReminderMinutes;
		},
		write: String,
		validate: (v) => {
			if (!isPrepareReminderMinutes(v)) {
				throw new RangeError('prepareReminderMinutes must be 5–60 in steps of 5');
			}
		}
	},
	classNotificationsEnabled: {
		key: KEYS.classNotificationsEnabled,
		...boolBit(false),
		validate: (v) => {
			if (typeof v !== 'boolean')
				throw new TypeError('classNotificationsEnabled must be a boolean');
		}
	},
	analyticsEnabled: {
		key: KEYS.analyticsEnabled,
		...boolBit(DEFAULT_USER_PREFERENCES.analyticsEnabled),
		validate: (v) => {
			if (typeof v !== 'boolean') throw new TypeError('analyticsEnabled must be a boolean');
		}
	},
	currentPeriodHighlightEnabled: { key: KEYS.currentPeriodHighlightEnabled, ...boolBit(false) },
	visualThemeId: {
		key: KEYS.visualThemeId,
		read: (raw) => raw?.trim() || undefined,
		write: String
	},
	locale: {
		key: KEYS.locale,
		read: (raw) => {
			const lower = raw?.toLowerCase();
			return lower === 'en' || lower === 'zh-cn' ? (lower as AppLocale) : undefined;
		},
		write: String
	}
};

const PREF_ENTRIES = Object.entries(PREF_CODECS) as Array<[PrefKey, (typeof PREF_CODECS)[PrefKey]]>;

/** Reads and normalizes user preferences from localStorage. */
export class PreferencesStore {
	constructor(private localStore: Storage | null) {}

	async getActiveTimetableId(): Promise<string | null> {
		return this.localStore?.getItem(KEYS.currentTimetableId) ?? null;
	}

	async setActiveTimetableId(id: string): Promise<void> {
		if (!this.localStore) return;
		if (id) this.localStore.setItem(KEYS.currentTimetableId, id);
		else this.localStore.removeItem(KEYS.currentTimetableId);
	}

	async getPreferences(): Promise<UserPreferences> {
		if (!this.localStore) return { ...DEFAULT_USER_PREFERENCES };
		const prefs: Record<string, unknown> = { schemaVersion: CURRENT_PREFERENCES_SCHEMA_VERSION };
		for (const [field, codec] of PREF_ENTRIES) {
			const value = codec.read(this.localStore.getItem(codec.key));
			if (field !== 'locale' || value !== undefined) prefs[field] = value;
		}
		return prefs as unknown as UserPreferences;
	}

	async savePreferences(patch: Partial<UserPreferences>): Promise<void> {
		for (const [field, codec] of PREF_ENTRIES) {
			if (field in patch) codec.validate?.(patch[field]);
		}
		if (!this.localStore) return;
		for (const [field, codec] of PREF_ENTRIES) {
			const value = patch[field];
			if (value !== undefined) {
				this.localStore.setItem(codec.key, (codec.write as (v: unknown) => string)(value));
			}
		}
	}
}
