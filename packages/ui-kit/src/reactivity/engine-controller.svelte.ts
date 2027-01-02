/// <reference types="svelte" />
import type {
	AcademicConfig,
	ChronosContext,
	ChronosEngine,
	ChronosEvents,
	Course,
	CourseRearrangement,
	DeepReadonly,
	DeleteTimetableResult,
	Disposable,
	ReadonlyCourseBadges,
	ReadonlyTimetable,
	ReadonlyUserPreferences,
	StandardSlotMap,
	Timetable,
	TimetableDetailsPatch,
	TimetableSummary,
	UserPreferences
} from '@chronos/core';
import { todayIsoDate, DEFAULT_USER_PREFERENCES } from '@chronos/core';
import { writable, type Readable, type Writable } from 'svelte/store';
import type { ChronosUiController, ChronosUiSnapshot } from './chronos-ui-controller';
import type { OverlayHistoryPort } from '../overlay/history-overlay';

export type ReactiveChronosControllerOptions = {
	overlayHistoryPort?: OverlayHistoryPort;
};

/**
 * ReactiveChronosController serves as the Svelte 5 Runes reactive bridge
 * connecting the headless ChronosEngine to UI components.
 */
export class ReactiveChronosController implements ChronosUiController {
	readonly overlayHistoryPort?: OverlayHistoryPort;
	readonly snapshot: Readable<ChronosUiSnapshot>;
	private readonly snapshotStore: Writable<ChronosUiSnapshot>;
	private hasSnapshotSubscribers = false;
	private engine: ChronosEngine;
	private disposables: Disposable[] = [];

	private _currentTimetable = $state.raw<ReadonlyTimetable | null>(null);
	private _timetables = $state.raw<readonly DeepReadonly<TimetableSummary>[]>([]);
	activeWeek = $state<number>(1);
	currentPeriodIndex = $state<number | null>(null);
	activeThemeId = $state<string | null>(null);
	activeIconThemeId = $state<string>('host-default');
	private _userPreferences = $state.raw<ReadonlyUserPreferences>({ ...DEFAULT_USER_PREFERENCES });
	locale = $state<string>('zh-cn');
	now = $state<Date>(new Date());
	todayIso = $state<string>(todayIsoDate());
	clockFrozen = $state(false);
	slotVersion = $state<number>(0);
	private _courseBadges = $state.raw<ReadonlyCourseBadges>(Object.freeze({}));
	coursePaletteRevision = $state<number>(0);
	calendarRevision = $state<number>(0);

	get currentTimetable(): ReadonlyTimetable | null {
		return this._currentTimetable;
	}
	get timetables(): readonly DeepReadonly<TimetableSummary>[] {
		return this._timetables;
	}
	get userPreferences(): ReadonlyUserPreferences {
		return this._userPreferences;
	}
	get courseBadges(): ReadonlyCourseBadges {
		return this._courseBadges;
	}

	constructor(engine: ChronosEngine, options: ReactiveChronosControllerOptions = {}) {
		this.overlayHistoryPort = options.overlayHistoryPort;
		this.engine = engine;
		this.snapshotStore = writable<ChronosUiSnapshot>(undefined, (set) => {
			this.hasSnapshotSubscribers = true;
			set(this.readSnapshot());
			return () => {
				this.hasSnapshotSubscribers = false;
			};
		});
		this.snapshot = Object.freeze({ subscribe: this.snapshotStore.subscribe });
		this.syncAllState();

		const listen = <E extends keyof ChronosEvents>(
			event: E,
			fn: (payload: ChronosEvents[E]) => void,
			push = true
		) => {
			this.disposables.push(
				this.engine.on(event, (payload) => {
					fn(payload);
					if (push) this.pushSnapshot();
				})
			);
		};
		const syncTimetable = () => {
			this._currentTimetable = this.engine.state.currentTimetable;
		};
		const bumpSlots = () => {
			this.slotVersion++;
		};

		listen('timetable:loaded', syncTimetable);
		listen('timetable:switched', syncTimetable);
		listen('timetable:updated', syncTimetable);
		listen(
			'timetable:followUpFailed',
			({ operation, timetableId, cause }) => {
				console.error(
					'[timetable] Write committed but follow-up failed:',
					{ operation, timetableId },
					cause
				);
				this.notify(this.translatePlugin('host-ui', 'timetable.savedFollowUpFailed'), 'warn');
			},
			false
		);
		listen('timetables:updated', () => {
			this._timetables = this.engine.state.timetables;
		});
		listen('preferences:updated', () => {
			this._userPreferences = this.engine.state.userPreferences;
		});
		listen('time:tick', ({ currentWeek, currentPeriod, now, todayIso, frozen }) => {
			if (this.activeWeek !== currentWeek) this.activeWeek = currentWeek;
			if (this.currentPeriodIndex !== currentPeriod) this.currentPeriodIndex = currentPeriod;
			if (this.now.getTime() !== now.getTime()) this.now = now;
			if (this.todayIso !== todayIso) this.todayIso = todayIso;
			if (this.clockFrozen !== frozen) this.clockFrozen = frozen;
		});
		listen('theme:changed', ({ themeId }) => {
			this.activeThemeId = themeId;
		});
		listen('iconTheme:changed', ({ iconThemeId }) => {
			this.activeIconThemeId = iconThemeId;
		});
		listen('i18n:localeChanged', ({ locale }) => {
			this.locale = locale;
			this.slotVersion++;
		});
		listen('slots:updated', bumpSlots);
		listen('plugin:loaded', bumpSlots);
		listen('plugin:unloaded', bumpSlots);
		listen('badges:updated', () => {
			this._courseBadges = this.engine.badges.getAll();
		});
		listen('coursePalette:changed', () => {
			this.coursePaletteRevision++;
		});
		listen('calendar:changed', () => {
			this.calendarRevision = this.engine.state.calendarRevision;
		});
	}

	getPluginContext = (pluginId: string): ChronosContext => this.engine.getPluginContext(pluginId);
	getPluginContextForSlot = <K extends keyof StandardSlotMap>(
		slotName: K,
		slotId: string
	): ChronosContext => this.engine.getPluginContextForSlot(slotName, slotId);

	getSlots<K extends keyof StandardSlotMap>(slotName: K): Array<StandardSlotMap[K]> {
		const _slotVersion = this.slotVersion;
		return this.engine.slots.get(slotName);
	}

	getSlotItem<K extends keyof StandardSlotMap>(
		slotName: K,
		id: string
	): StandardSlotMap[K] | undefined {
		const _slotVersion = this.slotVersion;
		return this.engine.slots.getSlotItem(slotName, id);
	}

	resolveSlotOwner<K extends keyof StandardSlotMap>(
		slotName: K,
		slotId: string
	): string | undefined {
		const _slotVersion = this.slotVersion;
		return this.engine.slots.resolveOwner(slotName, slotId);
	}

	resolveHolidays(timetable: ReadonlyTimetable) {
		const _calendarRevision = this.calendarRevision;
		return this.engine.resolveHolidays(timetable);
	}

	private pushSnapshot(): void {
		if (!this.hasSnapshotSubscribers) return;
		this.snapshotStore.set(this.readSnapshot());
	}

	private readSnapshot(): ChronosUiSnapshot {
		return Object.freeze({
			currentTimetable: this.currentTimetable,
			timetables: this.timetables,
			activeWeek: this.activeWeek,
			currentPeriodIndex: this.currentPeriodIndex,
			activeThemeId: this.activeThemeId,
			activeIconThemeId: this.activeIconThemeId,
			userPreferences: this.userPreferences,
			locale: this.locale,
			now: this.now,
			todayIso: this.todayIso,
			clockFrozen: this.clockFrozen,
			slotVersion: this.slotVersion,
			courseBadges: this.courseBadges,
			coursePaletteRevision: this.coursePaletteRevision,
			calendarRevision: this.calendarRevision
		});
	}

	private syncAllState(): void {
		const s = this.engine.state;
		this._currentTimetable = s.currentTimetable;
		this._timetables = s.timetables;
		this.activeWeek = s.activeWeek;
		this.currentPeriodIndex = s.currentPeriodIndex;
		this.activeThemeId = s.activeThemeId;
		this.activeIconThemeId = s.activeIconThemeId;
		this._userPreferences = s.userPreferences;
		this.locale = s.locale;
		this.now = s.now;
		this.todayIso = s.todayIso;
		this.clockFrozen = s.clockFrozen;
		this._courseBadges = this.engine.badges.getAll();
		this.calendarRevision = s.calendarRevision;
		this.slotVersion++;
		this.pushSnapshot();
	}

	createTimetable = (name: string, config?: Partial<AcademicConfig>): Promise<Timetable> =>
		this.engine.createTimetable(name, config);
	switchTimetable = (timetableId: string): Promise<void> =>
		this.engine.switchTimetable(timetableId);
	deleteTimetable = (timetableId: string): Promise<DeleteTimetableResult> =>
		this.engine.deleteTimetable(timetableId);
	updateTimetableDetails = (timetableId: string, patch: TimetableDetailsPatch): Promise<void> =>
		this.engine.updateTimetableDetails(timetableId, patch);
	saveCourse = (course: Course, timetableId?: string): Promise<void> =>
		this.engine.saveCourse(course, timetableId);
	updateCourse = (courseId: string, patch: Partial<Course>, timetableId?: string): Promise<void> =>
		this.engine.updateCourse(courseId, patch, timetableId);
	deleteCourse = (courseId: string, timetableId?: string): Promise<void> =>
		this.engine.deleteCourse(courseId, timetableId);
	deleteCourseForWeek = (courseId: string, week: number, timetableId?: string): Promise<void> =>
		this.engine.deleteCourseForWeek(courseId, week, timetableId);
	rearrangeCourse = (
		courseId: string,
		options: CourseRearrangement,
		timetableId?: string
	): Promise<Course | null> => this.engine.rearrangeCourse(courseId, options, timetableId);
	setTheme = (themeId: string): void => this.engine.setTheme(themeId);
	updatePreferences = (patch: Partial<UserPreferences>): Promise<void> =>
		this.engine.updatePreferences(patch);
	notify = (message: string, type: 'info' | 'warn' | 'error' = 'info'): void =>
		this.engine.notify(message, type);

	async clearAllData(): Promise<void> {
		await this.engine.clearAllData();
		this.syncAllState();
	}

	translatePlugin(pluginId: string, key: string, params?: Record<string, unknown>): string {
		const _slotVersion = this.slotVersion;
		return this.engine.translateForPlugin(pluginId, key, params);
	}

	dispose(): void {
		for (const d of this.disposables) d.dispose();
		this.disposables = [];
	}
}
