import type { Course } from '../../domain/course';
import { deleteCourseForWeek } from '../../domain/course-delete-week';
import { rearrangeCourseSchedule } from '../../domain/course-reorder';
import { createTimetable, type AcademicConfig, type Timetable } from '../../domain/timetable';
import type {
	ChronosActions,
	CourseRearrangement,
	DeleteTimetableResult,
	TimetableDetailsPatch
} from '../../types/actions';
import type { TimetableState } from './timetable-state';
import { immutableSnapshot } from '../immutable-snapshot';
import { cloneDomainValue } from '../../domain/clone-domain-value';

// Ports without transactional mutation (tests and non-browser hosts) share one write queue.
const mutations = new WeakMap<object, Promise<unknown>>();

function createTimetableId(): string {
	return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
		? `tt_${crypto.randomUUID()}`
		: `tt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/** Timetable & course CRUD for ChronosEngine. */
export class TimetableActions implements Pick<
	ChronosActions,
	| 'createTimetable'
	| 'importTimetable'
	| 'switchTimetable'
	| 'deleteTimetable'
	| 'updateTimetableDetails'
	| 'saveCourse'
	| 'updateCourse'
	| 'deleteCourse'
	| 'deleteCourseForWeek'
	| 'rearrangeCourse'
> {
	constructor(private readonly state: TimetableState) {}

	private async publishCommitted(
		saved: Timetable,
		canPublish: () => boolean,
		reread: boolean
	): Promise<void> {
		if (!canPublish()) return;
		let timetable = saved;
		if (reread) {
			const { storage } = this.state;
			if (storage.hydrateSnapshot) return this.state.synchronize(saved.id, canPublish, 'edit');
			// Neither persistence responses nor the subsequent reads are ordered by commit.
			for (;;) {
				const revision = this.state.revision;
				const canonical = await storage.getTimetable(saved.id);
				if (!canPublish() || !canonical) return;
				if (revision !== this.state.revision) continue;
				timetable = canonical;
				break;
			}
		}
		await this.state.publishSaved(timetable);
		if (canPublish()) await this.state.refreshList();
	}

	private async finalizeSavedTimetable(
		timetable: Timetable,
		operation: 'create' | 'import',
		canPublish: () => boolean,
		overwriteRevision?: number
	): Promise<Timetable> {
		try {
			// A concurrent publication may already include edits made after the overwrite committed.
			const reread = overwriteRevision !== undefined && overwriteRevision !== this.state.revision;
			await this.publishCommitted(timetable, canPublish, reread);
			if (canPublish() && (operation === 'import' || !this.state.current))
				await this.switchTimetable(timetable.id);
		} catch (cause) {
			if (!canPublish()) return timetable;
			this.state.events.emit('timetable:followUpFailed', {
				operation,
				timetableId: timetable.id,
				cause
			});
		}
		return timetable;
	}

	async createTimetable(name: string, config?: Partial<AcademicConfig>): Promise<Timetable> {
		const input = cloneDomainValue(config);
		const id = createTimetableId();
		const canPublish = this.state.capturePublication(id);
		const timetable = createTimetable({
			id,
			name,
			academicConfig: {
				termStartDate: input?.termStartDate ?? '',
				startWeek: input?.startWeek ?? 1,
				endWeek: input?.endWeek ?? 20,
				periodTimes: input?.periodTimes ?? []
			}
		});
		await this.state.storage.saveTimetable(immutableSnapshot(timetable));
		return this.finalizeSavedTimetable(timetable, 'create', canPublish);
	}

	async importTimetable(
		timetable: Timetable,
		options: { overwriteActive?: boolean } = {}
	): Promise<Timetable> {
		const input = cloneDomainValue(timetable);
		const importId = createTimetableId();
		const overwriteId = options.overwriteActive ? this.state.current?.id : undefined;
		const id = overwriteId ?? importId;
		const canPublish = this.state.capturePublication(id);
		// Codec IDs belong to the preview; persisted courses need globally unique IDs.
		const toSave = {
			...input,
			id,
			courses: input.courses.map((course, index) => ({
				...course,
				id: `${importId}_c_${index + 1}`
			}))
		};
		const overwriteRevision = overwriteId ? this.state.revision : undefined;
		await this.state.storage.saveTimetable(
			immutableSnapshot(toSave),
			overwriteId ? { requireExisting: true } : undefined
		);
		return this.finalizeSavedTimetable(toSave, 'import', canPublish, overwriteRevision);
	}

	async switchTimetable(timetableId: string): Promise<void> {
		return this.state.selection.change(() => this.switchSelection(timetableId));
	}

	private async switchSelection(timetableId: string): Promise<void> {
		const { storage } = this.state;
		let revision = this.state.revision;
		let timetable = await storage.getTimetable(timetableId);
		if (!timetable) throw new Error(`Timetable not found: ${timetableId}`);

		await storage.setActiveTimetableId(timetableId);
		while (revision !== this.state.revision) {
			revision = this.state.revision;
			timetable = await storage.getTimetable(timetableId);
			if (!timetable) throw new Error(`Timetable not found: ${timetableId}`);
		}
		await this.state.publish({ current: timetable, source: 'switch' });
	}

	async deleteTimetable(timetableId: string): Promise<DeleteTimetableResult> {
		return this.state.selection.change(async () => {
			if (!(await this.state.storage.getTimetable(timetableId)))
				throw new Error(`Timetable not found: ${timetableId}`);
			await this.state.storage.deleteTimetable(timetableId);
			// The deletion is committed. Remove stale state before any fallible follow-up.
			const wasCurrent = this.state.current?.id === timetableId;
			try {
				await this.state.publishDeleted(timetableId);
				await this.state.refreshList();
				if (wasCurrent) {
					await this.state.storage.setActiveTimetableId('');
					const next = this.state.list[0];
					if (next) await this.switchSelection(next.id);
				}
				return { followUpFailed: false };
			} catch (cause) {
				return { followUpFailed: true, cause };
			}
		});
	}

	async updateTimetableDetails(timetableId: string, patch: TimetableDetailsPatch): Promise<void> {
		const ownedPatch = immutableSnapshot(patch);
		return this.mutateTimetable(timetableId, (current) => ({
			...current,
			...ownedPatch,
			academicConfig: { ...current.academicConfig, ...ownedPatch.academicConfig },
			viewPrefs: { ...current.viewPrefs, ...ownedPatch.viewPrefs }
		}));
	}

	private targetTimetableId(timetableId?: string): string {
		const id = timetableId ?? this.state.current?.id;
		if (!id) throw new Error('No active timetable to change course');
		return id;
	}

	async saveCourse(course: Course, timetableId?: string): Promise<void> {
		const owned = immutableSnapshot(course);
		return this.mutateTimetable(this.targetTimetableId(timetableId), (current) => {
			const courses = [...current.courses];
			const index = courses.findIndex((entry) => entry.id === owned.id);
			if (index >= 0) courses[index] = owned;
			else courses.push(owned);
			return {
				...current,
				courses,
				viewPrefs: {
					...current.viewPrefs,
					showSaturday: current.viewPrefs.showSaturday || owned.dayOfWeek === 6,
					showSunday: current.viewPrefs.showSunday || owned.dayOfWeek === 7
				}
			};
		});
	}

	async updateCourse(
		courseId: string,
		patch: Partial<Course>,
		timetableId?: string
	): Promise<void> {
		const owned = immutableSnapshot(patch);
		return this.mutateTimetable(this.targetTimetableId(timetableId), (current) => ({
			...current,
			courses: current.courses.map((course) =>
				course.id === courseId ? { ...course, ...owned, id: course.id } : course
			)
		}));
	}

	async deleteCourse(courseId: string, timetableId?: string): Promise<void> {
		return this.mutateTimetable(this.targetTimetableId(timetableId), (current) => ({
			...current,
			courses: current.courses.filter((course) => course.id !== courseId)
		}));
	}

	async deleteCourseForWeek(courseId: string, week: number, timetableId?: string): Promise<void> {
		return this.mutateTimetable(this.targetTimetableId(timetableId), (current) => ({
			...current,
			courses:
				deleteCourseForWeek({
					currentCourses: current.courses,
					courseId,
					currentWeek: week,
					totalWeeks: current.academicConfig
				}) ?? current.courses
		}));
	}

	async rearrangeCourse(
		courseId: string,
		options: CourseRearrangement,
		timetableId?: string
	): Promise<Course | null> {
		let movedCourse: Course | null = null;
		await this.mutateTimetable(this.targetTimetableId(timetableId), (current) => {
			const result = rearrangeCourseSchedule({
				...options,
				currentCourses: current.courses,
				draggedCourseId: courseId,
				totalWeeks: current.academicConfig
			});
			movedCourse = result?.movedCourse ?? null;
			return { ...current, courses: result?.courses ?? current.courses };
		});
		return cloneDomainValue(movedCourse);
	}

	async mutateTimetable(
		timetableId: string,
		change: (current: Timetable) => Timetable
	): Promise<void> {
		const canPublish = this.state.capturePublication(timetableId);
		const before = this.state.revision;
		const storage = this.state.storage;
		const apply = (current: Timetable): Timetable =>
			immutableSnapshot({
				...change(current),
				id: current.id,
				schemaVersion: current.schemaVersion,
				createdAt: current.createdAt,
				updatedAt: Date.now()
			});
		let updated: Timetable;
		if (storage.mutateTimetable) {
			updated = await storage.mutateTimetable(timetableId, apply);
		} else {
			const operation = (mutations.get(storage) ?? Promise.resolve())
				.catch(() => {})
				.then(async () => {
					const current = await storage.getTimetable(timetableId);
					if (!current) throw new Error(`Timetable not found: ${timetableId}`);
					const next = apply(current);
					await storage.saveTimetable(next, { requireExisting: true });
					return next;
				});
			mutations.set(storage, operation);
			updated = await operation;
		}
		try {
			await this.publishCommitted(updated, canPublish, true);
		} catch (cause) {
			if (!canPublish()) return;
			if (this.state.revision === before) await this.state.publishSaved(updated);
			this.state.events.emit('timetable:followUpFailed', {
				operation: 'update',
				timetableId,
				cause
			});
		}
	}
}
