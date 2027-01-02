/** localStorage-backed user preference keys and read/write helpers for the web app. */
import {
	CURRENT_PREFERENCES_SCHEMA_VERSION,
	DEFAULT_USER_PREFERENCES as defaults,
	PREFERENCE_STORAGE_KEYS as KEYS,
	isFontSizeScale,
	isPrepareReminderMinutes,
	type UserPreferences
} from '@chronos/core';

function oneOf<T extends string>(allowed: readonly T[], fallback: T, normalize = true) {
	return {
		read(raw: string | null) {
			const value = normalize ? raw?.trim().toLowerCase() : raw;
			return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
		},
		write: String
	};
}

function numeric<T extends number>(
	valid: (value: unknown) => value is T,
	fallback: T,
	message: string
) {
	return {
		read(raw: string | null) {
			const value = raw === null ? undefined : Number(raw);
			return valid(value) ? value : fallback;
		},
		write: String,
		validate(value: unknown) {
			if (!valid(value)) throw new RangeError(message);
		}
	};
}

const boolBit = (fallback = false) => ({
	read: (raw: string | null) => (raw === null ? fallback : raw === '1'),
	write: (v: boolean) => (v ? '1' : '0')
});

const boolWord = (fallback = false) => ({
	read: (raw: string | null) => (raw === null ? fallback : raw === 'true'),
	write: String
});

function checkedBit(field: 'classNotificationsEnabled' | 'analyticsEnabled') {
	return {
		...boolBit(defaults[field]),
		validate(value: unknown) {
			if (typeof value !== 'boolean') throw new TypeError(`${field} must be a boolean`);
		}
	};
}

type PrefKey = Exclude<keyof UserPreferences, 'schemaVersion' | 'customMetadata'>;

const PREF_CODECS: {
	[K in PrefKey]: {
		read: (raw: string | null) => UserPreferences[K];
		write: (value: NonNullable<UserPreferences[K]>) => string;
		validate?: (value: unknown) => void;
	};
} = {
	themeMode: oneOf(['light', 'dark'], 'auto'),
	fontSizeScale: numeric(
		isFontSizeScale,
		defaults.fontSizeScale,
		'fontSizeScale must be 0.9, 1, 1.15 or 1.3'
	),
	timetableLayoutMode: oneOf(['compact', 'fixed'], defaults.timetableLayoutMode),
	wallpaperSource: oneOf(['custom', 'none', 'theme'], defaults.wallpaperSource, false),
	wallpaperColorEnabled: boolWord(false),
	wallpaperMaskEnabled: boolWord(defaults.wallpaperMaskEnabled),
	capsuleCornerStyle: oneOf(['rounded', 'sharp', 'pill'], defaults.capsuleCornerStyle),
	hapticFeedbackEnabled: boolBit(defaults.hapticFeedbackEnabled),
	reduceMotionEnabled: boolBit(),
	prepareReminderMinutes: numeric(
		isPrepareReminderMinutes,
		defaults.prepareReminderMinutes,
		'prepareReminderMinutes must be 5–60 in steps of 5'
	),
	classNotificationsEnabled: checkedBit('classNotificationsEnabled'),
	analyticsEnabled: checkedBit('analyticsEnabled'),
	currentPeriodHighlightEnabled: boolBit(),
	visualThemeId: { read: (raw) => raw?.trim() || undefined, write: String },
	locale: {
		read: (raw) => {
			const lower = raw?.toLowerCase();
			return lower === 'en' || lower === 'zh-cn' ? lower : undefined;
		},
		write: String
	}
};

const PREF_ENTRIES = (Object.keys(PREF_CODECS) as PrefKey[]).map((field) => ({
	field,
	key: KEYS[field],
	...PREF_CODECS[field]
}));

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
		if (!this.localStore) return { ...defaults };
		const prefs: Record<string, unknown> = { schemaVersion: CURRENT_PREFERENCES_SCHEMA_VERSION };
		for (const { field, key, read } of PREF_ENTRIES) {
			const value = read(this.localStore.getItem(key));
			if (field !== 'locale' || value !== undefined) prefs[field] = value;
		}
		return prefs as unknown as UserPreferences;
	}

	async savePreferences(patch: Partial<UserPreferences>): Promise<void> {
		for (const { field, validate } of PREF_ENTRIES) {
			if (field in patch) validate?.(patch[field]);
		}
		if (!this.localStore) return;
		for (const { field, key, write } of PREF_ENTRIES) {
			const value = patch[field];
			if (value !== undefined) {
				this.localStore.setItem(key, (write as (v: unknown) => string)(value));
			}
		}
	}
}
