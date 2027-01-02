import { countDistinctCourseNames } from '../../domain/course';
import type { Timetable } from '../../domain/timetable';
import type { IStorageService } from '../../types/services';
import type { ChronosEngineState, ReadonlyTimetable, TimetableSummary } from '../../types/state';
import { BadgeManager } from '../badge-manager';
import type { EventPipeline } from '../event-pipeline';
import { immutableSnapshot } from '../immutable-snapshot';
import { EngineTimeKeeper } from './engine-time-keeper';
import { TimetableSelection } from './timetable-selection';

export type TimetablePublication = {
	list?: TimetableSummary[];
	current?: Timetable | null;
	source?: 'load' | 'switch';
};

/** The shared publication boundary for storage snapshots and committed local edits. */
export class TimetableState {
	readonly selection = new TimetableSelection();
	readonly clock: EngineTimeKeeper;
	readonly badges: BadgeManager;
	private _current: ReadonlyTimetable | null = null;
	private _list: ChronosEngineState['timetables'] = Object.freeze([]);
	private _revision = 0;
	private readSequence = 0;
	private publishedRead = 0;
	private _generation = 0;
	private readonly deletions = new Map<string, number>();
	private disposed = false;

	constructor(
		readonly storage: IStorageService,
		readonly events: EventPipeline
	) {
		this.clock = new EngineTimeKeeper(events, () => this.current);
		this.badges = new BadgeManager(
			(badges) => events.emit('badges:updated', { badges }),
			() => this.current?.courses
		);
	}

	get current() {
		return this._current;
	}

	get list() {
		return this._list;
	}

	get revision() {
		return this._revision;
	}

	get generation() {
		return this._generation;
	}

	/** Clear and deletion cancel pending writes' publications, never the writes themselves. */
	capturePublication(id: string): () => boolean {
		const generation = this.generation;
		const deletion = this.deletions.get(id);
		return () =>
			!this.disposed && this.generation === generation && this.deletions.get(id) === deletion;
	}

	invalidatePublications(): void {
		this._generation++;
		this.deletions.clear();
		this._revision++;
	}

	async readSnapshot(activeId: string | null) {
		if (this.storage.hydrateSnapshot) return this.storage.hydrateSnapshot(activeId);
		const [list, current] = await Promise.all([
			this.storage.listTimetables(),
			activeId ? this.storage.getTimetable(activeId) : null
		]);
		return { list, current };
	}

	/** A storage notification can race the snapshot read following a local commit. */
	async synchronize(
		activeId: string | null,
		canPublish: () => boolean,
		source: 'notification' | 'edit'
	): Promise<void> {
		while (canPublish()) {
			const revision = this.revision;
			const read = ++this.readSequence;
			const { list, current } = await this.readSnapshot(activeId);
			if (!canPublish()) return;
			if (revision !== this.revision) {
				// A newer complete read of the same selection already covers this commit.
				// Partial changes or different selections need a fresh snapshot.
				if (!this.publishedRead || activeId !== (this.current?.id ?? null)) continue;
				if (read < this.publishedRead) return;
			}
			// A fallback suggested by the storage port can only be selected at startup.
			const selected = current?.id === activeId ? current : null;
			if (source === 'edit') {
				if (!selected) return;
				if (this.current?.id !== activeId) return this.publish({ list });
			}
			return this.publish({ list, current: selected }, read);
		}
	}

	async refreshList(): Promise<void> {
		const revision = this.revision;
		const list = await this.storage.listTimetables();
		if (revision === this.revision) await this.publish({ list });
	}

	async publishSaved(timetable: Timetable): Promise<void> {
		const list = [
			{
				id: timetable.id,
				name: timetable.name,
				updatedAt: timetable.updatedAt,
				courseCount: countDistinctCourseNames(timetable.courses)
			},
			...this.list.filter((summary) => summary.id !== timetable.id)
		].sort((a, b) => b.updatedAt - a.updatedAt);
		await this.publish({
			list,
			current: this.current?.id === timetable.id ? timetable : undefined
		});
	}

	async publishDeleted(id: string): Promise<void> {
		this.deletions.set(id, (this.deletions.get(id) ?? 0) + 1);
		await this.publish({
			list: this.list.filter((summary) => summary.id !== id),
			current: this.current?.id === id ? null : undefined
		});
	}

	async publish({ list, current, source }: TimetablePublication, read = 0): Promise<void> {
		if (this.disposed) return;
		const previousId = this.current?.id ?? null;
		// Accept both halves before notifying any listener. Only owned snapshots leave the engine.
		const acceptedList = list ? immutableSnapshot(list) : this.list;
		const timetable = current === undefined ? this.current : immutableSnapshot(current);
		this._revision++;
		this.publishedRead = read;
		this._list = acceptedList;
		this._current = timetable;
		if (current !== undefined) {
			this.clock.updateTime();
			if (source === 'load') this.clock.start();
			else this.clock.reschedule();
		}
		const badges =
			current === undefined ? undefined : this.badges.recalculate(timetable?.courses ?? []);
		if (list) this.events.emit('timetables:updated', { timetables: acceptedList });
		if (source === 'load' && timetable) {
			this.events.emit('timetable:loaded', { timetable });
		} else if (source === 'switch' && timetable) {
			this.events.emit('timetable:switched', { previousId, currentId: timetable.id, timetable });
		} else if (current !== undefined && (source !== 'load' || previousId !== null)) {
			this.events.emit('timetable:updated', { timetable });
		}
		await badges;
	}

	dispose(): void {
		this.disposed = true;
		this.invalidatePublications();
		this.selection.invalidate();
		this.clock.dispose();
		this.badges.dispose();
	}
}
