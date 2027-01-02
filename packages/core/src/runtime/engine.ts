import type { CalendarHoliday } from '../domain/timetable';
import type { UserPreferences } from '../domain/preferences';
import { HOST_DEFAULT_ICON_THEME_ID } from '../theme/theme-defaults';
import { todayIsoDate } from '../algorithms/date';
import type { ChronosEnv } from '../types/env';
import type {
	Disposable,
	ICoursePresentationService,
	IHttpService,
	IRuntimeService,
	IStorageService
} from '../types/services';
import type { ChronosEvents, ChronosPlugin } from '../types/context';
import type { ChronosSlotMap } from '../types/slots';
import { EventPipeline } from './event-pipeline';
import { HierarchicalSlotRegistry } from './hierarchical-slot-registry';
import { ThemeRegistry } from './theme-registry';
import { IconThemeRegistry } from './icon-theme-registry';
import type { BadgeManager } from './badge-manager';
import type { ScopedContext } from './scoped-context';
import type { EngineContextHost } from './engine-context-host';
import { I18nCatalog, interpolateMessage } from '../i18n/i18n-catalog';
import type { ThemeContribution } from '../types/contributions';
import type { ChronosActions } from '../types/actions';
import type { ChronosEngineState, ReadonlyTimetable } from '../types/state';
import { TimetableState } from './engine/timetable-state';
import { TimetableActions } from './engine/timetable-actions';
import { StorageSyncHandler } from './engine/storage-sync-handler';
import {
	PluginLifecycleManager,
	type PluginLoadHandle,
	type PluginLoadOptions
} from './engine/plugin-lifecycle-manager';
import { immutableSnapshot } from './immutable-snapshot';

export interface ChronosEngineOptions {
	env: ChronosEnv;
	initialLocale?: string;
	presetThemes?: ThemeContribution[];
	presetI18nCatalogs?: Array<{
		pluginId: string;
		messages: Record<string, Record<string, string>>;
	}>;
	onNotification?: (message: string, type: 'info' | 'warn' | 'error') => void;
}

export class ChronosEngine implements EngineContextHost, ChronosActions, Disposable {
	readonly env: ChronosEnv;
	readonly events = new EventPipeline();
	readonly slots: HierarchicalSlotRegistry;
	readonly themes: ThemeRegistry;
	readonly iconThemes: IconThemeRegistry;
	readonly badges: BadgeManager;
	readonly i18nCatalog = new I18nCatalog();

	private _locale: string;
	private _onNotification?: (message: string, type: 'info' | 'warn' | 'error') => void;
	private calendarRevision = 0;
	private holidayContributions: unknown[] = [];
	private _activeThemeId: string | null = null;
	private readonly replacingPlugins = new Set<string>();
	private defaultTheme: { pluginId: string; themeId: string } | null = null;

	private readonly timetables: TimetableState;
	private readonly timetableActions: TimetableActions;
	private readonly storageSync: StorageSyncHandler;
	private readonly pluginLifecycle: PluginLifecycleManager;

	constructor(options: ChronosEngineOptions) {
		this._locale = options.initialLocale ?? 'zh-cn';
		this._onNotification = options.onNotification;
		this.env = options.env;

		this.slots = new HierarchicalSlotRegistry(() => {
			this.events.emit('slots:updated', undefined);
			const providers = this.slots.get('calendar.holidays');
			if (
				providers.length !== this.holidayContributions.length ||
				providers.some((provider, i) => provider !== this.holidayContributions[i])
			) {
				this.holidayContributions = providers;
				this.calendarRevision++;
				this.events.emit('calendar:changed', { revision: this.calendarRevision });
			}
		});
		this.themes = new ThemeRegistry(this.slots, () => {
			this.events.emit('theme:changed', { themeId: this._activeThemeId });
			this.emitIconThemeChanged();
		});
		this.iconThemes = new IconThemeRegistry(this.slots, () => this.emitIconThemeChanged());
		this.timetables = new TimetableState(this.storage, this.events);
		this.badges = this.timetables.badges;

		for (const theme of options.presetThemes ?? []) this.themes.registerTheme(theme);
		for (const { pluginId, messages } of options.presetI18nCatalogs ?? [])
			this.i18nCatalog.register(pluginId, messages);

		this.timetableActions = new TimetableActions(this.timetables);
		this.storageSync = new StorageSyncHandler(this.timetables, () => this.emitIconThemeChanged());
		this.pluginLifecycle = new PluginLifecycleManager(
			this,
			this.storage,
			this.events,
			this.i18nCatalog
		);
	}

	get storage(): IStorageService {
		return this.env.storage;
	}
	get http(): IHttpService {
		return this.env.http;
	}
	get runtime(): IRuntimeService {
		return {
			platform: this.env.platform,
			sha256: this.env.runtime.sha256.bind(this.env.runtime)
		};
	}
	get coursePresentation(): ICoursePresentationService | undefined {
		return this.env.coursePresentation;
	}
	get locale(): string {
		return this._locale;
	}
	get defaultThemeId(): string | null {
		return this.defaultTheme?.themeId ?? null;
	}

	setLocale(locale: string): void {
		this._locale = locale;
		this.events.emit('i18n:localeChanged', { locale });
	}

	translateForPlugin(pluginId: string, key: string, params?: Record<string, unknown>): string {
		const fromCatalog = this.i18nCatalog.t(pluginId, key, this._locale);
		if (fromCatalog !== undefined) return interpolateMessage(fromCatalog, params);
		return params && typeof params.default === 'string' ? params.default : key;
	}

	get state(): ChronosEngineState {
		const now = this.timetables.clock.now();
		return {
			currentTimetable: this.timetables.current,
			calendarRevision: this.calendarRevision,
			timetables: this.timetables.list,
			activeWeek: this.timetables.clock.activeWeek,
			currentPeriodIndex: this.timetables.clock.currentPeriodIndex,
			activeThemeId: this._activeThemeId,
			activeIconThemeId: this.resolveActiveIconThemeId(),
			userPreferences: this.storageSync.preferences,
			now,
			todayIso: todayIsoDate(now),
			clockFrozen: this.timetables.clock.isFrozen(),
			locale: this._locale
		};
	}

	resolveHolidays(timetable: ReadonlyTimetable): readonly CalendarHoliday[] {
		const holidays = new Map<string, CalendarHoliday>();
		for (const provider of this.slots.get('calendar.holidays')) {
			for (const holiday of provider.getHolidays(timetable)) {
				if (!holidays.has(holiday.date)) holidays.set(holiday.date, holiday);
			}
		}
		return immutableSnapshot([...holidays.values()].sort((a, b) => a.date.localeCompare(b.date)));
	}

	get actions(): ChronosActions {
		return {
			createTimetable: this.createTimetable.bind(this),
			importTimetable: this.importTimetable.bind(this),
			switchTimetable: this.switchTimetable.bind(this),
			deleteTimetable: this.deleteTimetable.bind(this),
			updateTimetableDetails: this.updateTimetableDetails.bind(this),
			saveCourse: this.saveCourse.bind(this),
			updateCourse: this.updateCourse.bind(this),
			deleteCourse: this.deleteCourse.bind(this),
			deleteCourseForWeek: this.deleteCourseForWeek.bind(this),
			rearrangeCourse: this.rearrangeCourse.bind(this),
			setTheme: this.setTheme.bind(this),
			updatePreferences: this.updatePreferences.bind(this),
			revertToDefaultThemes: this.revertToDefaultThemes.bind(this),
			notify: this.notify.bind(this),
			setVirtualNow: this.setVirtualNow.bind(this)
		};
	}

	init(): Promise<void> {
		return this.storageSync.hydrate();
	}

	clearAllData(): Promise<void> {
		return this.storageSync.clearAllData();
	}

	now = (): Date => this.timetables.clock.now();
	setVirtualNow = (now: Date | null): void => this.timetables.clock.setVirtualNow(now);
	refreshSystemTime = (): void => this.timetables.clock.refreshSystemTime();
	updateTime = (now?: Date): void => this.timetables.clock.updateTime(now);

	createTimetable: ChronosActions['createTimetable'] = (name, config) =>
		this.timetableActions.createTimetable(name, config);
	importTimetable: ChronosActions['importTimetable'] = (timetable, options) =>
		this.timetableActions.importTimetable(timetable, options);
	switchTimetable: ChronosActions['switchTimetable'] = (id) =>
		this.timetableActions.switchTimetable(id);
	deleteTimetable: ChronosActions['deleteTimetable'] = (id) =>
		this.timetableActions.deleteTimetable(id);
	updateTimetableDetails: ChronosActions['updateTimetableDetails'] = (id, patch) =>
		this.timetableActions.updateTimetableDetails(id, patch);
	saveCourse: ChronosActions['saveCourse'] = (course, timetableId) =>
		this.timetableActions.saveCourse(course, timetableId);
	updateCourse: ChronosActions['updateCourse'] = (id, patch, timetableId) =>
		this.timetableActions.updateCourse(id, patch, timetableId);
	deleteCourse: ChronosActions['deleteCourse'] = (id, timetableId) =>
		this.timetableActions.deleteCourse(id, timetableId);
	deleteCourseForWeek: ChronosActions['deleteCourseForWeek'] = (id, week, timetableId) =>
		this.timetableActions.deleteCourseForWeek(id, week, timetableId);
	rearrangeCourse: ChronosActions['rearrangeCourse'] = (id, options, timetableId) =>
		this.timetableActions.rearrangeCourse(id, options, timetableId);

	validateDefaultTheme(selection: { pluginId: string; themeId: string }): void {
		if (
			!this.themes.isSelectable(selection.themeId) ||
			this.slots.resolveOwner('theme.definition', selection.themeId) !== selection.pluginId
		)
			throw new Error(`Invalid default theme ${selection.themeId} from ${selection.pluginId}`);
	}

	configureDefaultTheme(selection: { pluginId: string; themeId: string }): void {
		this.validateDefaultTheme(selection);
		this.defaultTheme = selection;
		this.setTheme(this.resolveThemeId(this.storageSync.preferences.visualThemeId));
	}

	clearDefaultTheme(): void {
		this.defaultTheme = null;
		this.setTheme(null);
	}

	/** Allows a host transaction to replace runtime assets without clearing theme selection. */
	async withPluginReplacement<T>(pluginId: string, replace: () => Promise<T>): Promise<T> {
		if (this.replacingPlugins.has(pluginId))
			throw new Error(`Plugin ${pluginId} is already being replaced`);
		this.replacingPlugins.add(pluginId);
		try {
			return await replace();
		} finally {
			this.replacingPlugins.delete(pluginId);
		}
	}

	assertPluginRemovable(pluginId: string): void {
		if (this.defaultTheme?.pluginId === pluginId && !this.replacingPlugins.has(pluginId))
			throw new Error(`Default theme provider ${pluginId} cannot be removed`);
	}

	resolveThemeId(preferred?: string | null): string | null {
		return preferred && this.themes.isSelectable(preferred) ? preferred : this.defaultThemeId;
	}

	setTheme(themeId: string | null): void {
		this._activeThemeId = themeId;
		this.events.emit('theme:changed', { themeId });
		this.emitIconThemeChanged();
	}

	private resolveActiveIconThemeId(): string {
		const recommended = this.themes.getTheme(this._activeThemeId)?.recommendedIconTheme;
		return recommended && this.iconThemes.getIconTheme(recommended)
			? recommended
			: HOST_DEFAULT_ICON_THEME_ID;
	}

	private emitIconThemeChanged(): void {
		this.events.emit('iconTheme:changed', { iconThemeId: this.resolveActiveIconThemeId() });
	}

	async revertToDefaultThemes(): Promise<void> {
		const defaultId = this.defaultThemeId;
		if (!defaultId || !this.themes.isSelectable(defaultId)) return;
		const preferred = this.storageSync.preferences.visualThemeId;
		if (
			(this._activeThemeId && !this.themes.isSelectable(this._activeThemeId)) ||
			(preferred && !this.themes.isSelectable(preferred))
		) {
			this.setTheme(defaultId);
			await this.updatePreferences({
				visualThemeId: defaultId,
				wallpaperSource: 'none',
				wallpaperColorEnabled: false
			});
		}
	}

	updatePreferences(patch: Partial<UserPreferences>): Promise<void> {
		return this.storageSync.updatePreferences(patch);
	}

	notify(message: string, type: 'info' | 'warn' | 'error' = 'info'): void {
		this._onNotification?.(message, type);
	}

	getPluginContext = (pluginId: string): ScopedContext<Record<string, unknown>> =>
		this.pluginLifecycle.getPluginContext(pluginId);
	getPluginContextForSlot = <K extends keyof ChronosSlotMap>(
		slotName: K,
		slotId: string
	): ScopedContext<Record<string, unknown>> =>
		this.pluginLifecycle.getPluginContextForSlot(slotName, slotId);
	isPluginLoaded = (pluginId: string): boolean => this.pluginLifecycle.isPluginLoaded(pluginId);

	async loadPlugin<Config extends object = Record<string, unknown>>(
		plugin: ChronosPlugin<Config>,
		options?: PluginLoadOptions
	): Promise<PluginLoadHandle> {
		this.assertPluginRemovable(plugin.id);
		const handle = await this.pluginLifecycle.loadPlugin(plugin, options);
		return {
			accept: (revision) => handle.accept(revision),
			dispose: () => {
				this.assertPluginRemovable(plugin.id);
				handle.dispose();
			}
		};
	}

	async unloadPlugin(pluginId: string): Promise<void> {
		this.assertPluginRemovable(pluginId);
		return this.pluginLifecycle.unloadPlugin(pluginId);
	}

	on = <E extends keyof ChronosEvents>(
		event: E,
		handler: (payload: ChronosEvents[E]) => void | Promise<void>
	): Disposable => this.events.on(event, handler);

	dispose(): void {
		this.pluginLifecycle.disposeAll();
		this.storageSync.dispose();
		this.timetables.dispose();
		this.i18nCatalog.dispose();
		this.events.dispose();
		this.slots.dispose();
		this.themes.dispose();
		this.iconThemes.dispose();
	}
}
