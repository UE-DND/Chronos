import {
	CURRENT_PREFERENCES_SCHEMA_VERSION,
	DEFAULT_USER_PREFERENCES,
	isPrepareReminderMinutes,
	type UserPreferences
} from '../../domain/preferences';
import { StorageClearError, type Disposable, type StorageChangeEvent } from '../../types/services';
import type { ReadonlyUserPreferences } from '../../types/state';
import { immutableSnapshot } from '../immutable-snapshot';
import type { TimetablePublication, TimetableState } from './timetable-state';

/** Coordinates hydration, storage notifications and data resets for one engine. */
export class StorageSyncHandler {
	private subscription?: Disposable;
	private disposed = false;
	private preferenceRead = 0;
	private _preferences: ReadonlyUserPreferences = immutableSnapshot(DEFAULT_USER_PREFERENCES);

	constructor(
		private readonly state: TimetableState,
		private readonly onPreferencesChanged: () => void
	) {}

	get preferences() {
		return this._preferences;
	}

	private async publishPreferences(
		preferences: UserPreferences,
		timetables?: TimetablePublication
	): Promise<void> {
		if (this.disposed) return;
		this.preferenceRead++;
		const accepted = immutableSnapshot(preferences);
		this._preferences = accepted;
		if (timetables) await this.state.publish(timetables);
		if (this.disposed || accepted !== this._preferences) return;
		this.onPreferencesChanged();
		this.state.events.emit('preferences:updated', { preferences: this._preferences });
	}

	async updatePreferences(patch: Partial<UserPreferences>): Promise<void> {
		const ownedPatch = immutableSnapshot(patch);
		if (
			'classNotificationsEnabled' in ownedPatch &&
			typeof ownedPatch.classNotificationsEnabled !== 'boolean'
		)
			throw new TypeError('classNotificationsEnabled must be a boolean');
		if ('analyticsEnabled' in ownedPatch && typeof ownedPatch.analyticsEnabled !== 'boolean')
			throw new TypeError('analyticsEnabled must be a boolean');
		if (
			'prepareReminderMinutes' in ownedPatch &&
			!isPrepareReminderMinutes(ownedPatch.prepareReminderMinutes)
		)
			throw new RangeError('prepareReminderMinutes must be 5–60 in steps of 5');
		const generation = this.state.generation;
		await this.state.storage.savePreferences(ownedPatch);
		if (this.disposed || generation !== this.state.generation) return;
		await this.publishPreferences({
			...this._preferences,
			...ownedPatch,
			schemaVersion: CURRENT_PREFERENCES_SCHEMA_VERSION
		});
	}

	async hydrate(): Promise<void> {
		await this.loadInitialState();
		if (!this.disposed)
			this.subscription ??= this.state.storage.onChanged?.((event) => this.handleChange(event));
	}

	private async loadInitialState(): Promise<void> {
		const { selection, storage } = this.state;
		const generation = this.state.generation;
		let preferenceRead = ++this.preferenceRead;
		const token = selection.snapshot();
		let [prefs, activeId] = await Promise.all([
			storage.getPreferences(),
			storage.getActiveTimetableId()
		]);
		if (!selection.isCurrent(token)) return;
		const readTimetables = async () => {
			const revision = this.state.revision;
			let { list, current } = await this.state.readSnapshot(activeId);
			if (!current && list[0] && revision === this.state.revision)
				current = await storage.getTimetable(list[0].id);
			return { revision, list, current };
		};
		let snapshot = await readTimetables();
		if (!selection.isCurrent(token)) return;
		await selection.change(async () => {
			// Edits can commit during either read or while persisting a fallback selection.
			// Reload only the affected snapshot before publishing both together.
			while (!this.disposed && generation === this.state.generation) {
				const { revision, list, current } = snapshot;
				if (revision !== this.state.revision) {
					snapshot = await readTimetables();
				} else if (preferenceRead !== this.preferenceRead) {
					preferenceRead = this.preferenceRead;
					prefs = await storage.getPreferences();
				} else if (current && current.id !== activeId) {
					activeId = current.id;
					await storage.setActiveTimetableId(activeId);
				} else {
					return this.publishPreferences(prefs, { list, current, source: 'load' });
				}
			}
		});
	}

	private async handleChange(event: StorageChangeEvent): Promise<void> {
		const { selection, storage } = this.state;
		if (event.type === 'preferences') {
			const read = ++this.preferenceRead;
			const prefs = await storage.getPreferences();
			if (read === this.preferenceRead) await this.publishPreferences(prefs);
		} else if (event.type === 'timetable') {
			await selection.whenSettled();
			if (this.disposed) return;
			const token = selection.snapshot();
			const activeId = await storage.getActiveTimetableId();
			await this.state.synchronize(activeId, () => selection.isCurrent(token), 'notification');
		}
	}

	async clearAllData(): Promise<void> {
		this.preferenceRead++;
		this.state.invalidatePublications();
		try {
			await this.state.selection.change(async () => {
				const { storage } = this.state;
				let cleanupError: StorageClearError | undefined;
				if (storage.clearAllData) {
					try {
						await storage.clearAllData();
					} catch (error) {
						if (!(error instanceof StorageClearError)) throw error;
						cleanupError = error;
					}
				} else {
					for (const t of await storage.listTimetables()) await storage.deleteTimetable(t.id);
					await storage.setActiveTimetableId('');
				}
				await this.publishPreferences(DEFAULT_USER_PREFERENCES, { current: null, list: [] });
				if (cleanupError) throw cleanupError;
			});
		} finally {
			this.state.invalidatePublications();
		}
	}

	dispose(): void {
		this.disposed = true;
		this.subscription?.dispose();
		this.subscription = undefined;
	}
}
