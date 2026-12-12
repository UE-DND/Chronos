import type { ChronosUiView, ChronosUiSnapshot } from '@chronos/ui-kit';
import { appLocaleToBcp47, haptic } from '@chronos/ui-kit';
import {
	currentTimeMinutes,
	DEFAULT_USER_PREFERENCES,
	ICoursePresentationService,
	type ChronosContext,
	normalizedCourseName,
	todayIsoDate,
	type CoursePaletteEntry
} from '@chronos/core';
import type { TodayScope } from './constants';
import {
	attachCourseStatuses,
	queryTodayCourses,
	type TodayCourseEntry,
	type TodayCourseHit
} from './today-courses';

export function coursePaintKey(timetableId: string, courseName: string): string {
	return `${timetableId}\0${normalizedCourseName(courseName)}`;
}

export interface TodayScreenController {
	readonly state: {
		readonly phase: 'loading' | 'ready' | 'failed';
		readonly error: unknown;
		readonly hasResult: boolean;
		readonly saveError: unknown;
	};
	readonly today: string;
	readonly now: Date;
	readonly scope: TodayScope;
	readonly prepareReminderMinutes: number;
	readonly courseEntries: TodayCourseEntry[];
	readonly paintByCourseKey: ReadonlyMap<string, CoursePaletteEntry>;
	init(controller: ChronosUiView, context: ChronosContext): Promise<void>;
	dispose(): void;
	persistScope(nextScope: TodayScope): Promise<void>;
	retry(): Promise<void>;
}

const INITIAL_STATE: TodayScreenController['state'] = {
	phase: 'loading',
	error: null,
	hasResult: false,
	saveError: null
};

class TodayScreenControllerImpl implements TodayScreenController {
	private controller?: ChronosUiView;
	private context?: ChronosContext;
	private snapshot = $state.raw<ChronosUiSnapshot | null>(null);
	scope = $state<TodayScope>('active');
	courseEntries = $state.raw<TodayCourseEntry[]>([]);
	paintByCourseKey = $state.raw<Map<string, CoursePaletteEntry>>(new Map());
	state = $state.raw<TodayScreenController['state']>(INITIAL_STATE);

	private hits: TodayCourseHit[] = [];
	private disposed = false;
	private unsubscribeSnapshot?: () => void;
	private unsubscribeConfig?: () => void;
	private courseRequest = 0;
	private paintRequest = 0;
	private saveRequest = 0;
	private queryKey = '';
	private paletteRevision?: number;
	private queryDirty = false;
	private paintsDirty = false;
	private queued?: Promise<void>;

	get now() {
		return this.snapshot?.now ?? new Date();
	}
	get today() {
		return this.snapshot?.todayIso || todayIsoDate();
	}
	get prepareReminderMinutes() {
		return (
			this.snapshot?.userPreferences.prepareReminderMinutes ??
			DEFAULT_USER_PREFERENCES.prepareReminderMinutes
		);
	}

	private updateStatuses() {
		this.courseEntries = attachCourseStatuses(
			this.hits,
			currentTimeMinutes(this.now),
			this.prepareReminderMinutes,
			appLocaleToBcp47(this.snapshot?.locale)
		);
	}

	private async refreshPaints() {
		const request = ++this.paintRequest;
		const entries = this.courseEntries;
		try {
			const presentation = this.context?.tryService(ICoursePresentationService);
			const paints = new Map<string, CoursePaletteEntry>();
			if (presentation) {
				await Promise.all(
					[...new Set(entries.map((entry) => entry.hit.timetableId))].map(async (id) => {
						const lookup = await presentation.resolveCoursePaintsForTimetable(id);
						for (const [name, paint] of lookup) paints.set(coursePaintKey(id, name), paint);
					})
				);
			}
			if (!this.disposed && request === this.paintRequest) this.paintByCourseKey = paints;
		} catch (error) {
			if (this.disposed || request !== this.paintRequest) return;
			console.error('[today] course colors failed', error);
			this.paintByCourseKey = new Map();
		}
	}

	private failQuery(error: unknown) {
		console.error('[today] course query failed', error);
		this.state = { ...this.state, phase: 'failed', error };
	}

	private async queryCourses() {
		const request = ++this.courseRequest;
		const timetable = this.snapshot?.currentTimetable;
		this.state = { ...this.state, phase: 'loading', error: null };
		if (!this.controller || !timetable) {
			this.hits = [];
			this.courseEntries = [];
			this.paintByCourseKey = new Map();
			this.state = { ...this.state, phase: 'ready', hasResult: true };
			return;
		}
		try {
			const result = await queryTodayCourses(this.context!.query, {
				todayIso: this.today,
				scope: this.scope,
				timetable,
				getHolidays: (entry) => this.context!.calendar.getHolidays(entry)
			});
			if (this.disposed || request !== this.courseRequest) return;
			this.hits = result;
			this.updateStatuses();
			this.state = { ...this.state, phase: 'ready', error: null, hasResult: true };
			await this.refreshPaints();
		} catch (error) {
			if (this.disposed || request !== this.courseRequest) return;
			this.failQuery(error);
			++this.paintRequest;
		}
	}

	private schedule(): Promise<void> {
		if (this.disposed || !this.snapshot) return Promise.resolve();
		const timetable = this.snapshot.currentTimetable;
		// Value comparison ignores unrelated snapshot notifications and tolerates mutable host entities.
		const key = JSON.stringify([
			this.today,
			this.scope,
			this.snapshot.calendarRevision,
			timetable?.id,
			timetable?.academicConfig,
			timetable?.courses,
			this.scope === 'all' ? this.snapshot.timetables.map((t) => [t.id, t.updatedAt]) : null
		]);
		if (key !== this.queryKey) {
			this.queryKey = key;
			this.queryDirty = true;
			++this.courseRequest;
			++this.paintRequest;
		}
		if (this.paletteRevision !== this.snapshot.coursePaletteRevision) {
			this.paletteRevision = this.snapshot.coursePaletteRevision;
			this.paintsDirty = true;
			++this.paintRequest;
		}
		this.queued ??= Promise.resolve().then(async () => {
			this.queued = undefined;
			if (this.disposed) return;
			const query = this.queryDirty;
			const paint = this.paintsDirty;
			this.queryDirty = false;
			this.paintsDirty = false;
			if (query) await this.queryCourses();
			else if (this.state.phase === 'ready') {
				try {
					this.updateStatuses();
					if (paint) await this.refreshPaints();
				} catch (error) {
					if (!this.disposed) this.failQuery(error);
				}
			}
		});
		return this.queued;
	}

	private readConfig(config: Record<string, unknown>) {
		this.scope = config.scope === 'all' ? 'all' : 'active';
	}

	async init(next: ChronosUiView, ctx: ChronosContext) {
		if (this.disposed || this.controller) return;
		this.controller = next;
		this.context = ctx;
		this.readConfig(ctx.config);
		// Let immediate teardown win before creating subscriptions.
		await Promise.resolve();
		if (this.disposed) return;
		const subscription = ctx.on('config:changed', (event) => {
			if (this.disposed || event.pluginId !== this.context?.pluginId) return;
			this.readConfig(event.config);
			void this.schedule();
		});
		this.unsubscribeConfig = () => subscription.dispose();
		this.unsubscribeSnapshot = next.snapshot.subscribe((value) => {
			this.snapshot = value;
			void this.schedule();
		});
		await this.queued;
	}

	async persistScope(next: TodayScope) {
		if (this.disposed || !this.controller) return;
		const request = ++this.saveRequest;
		if (this.scope !== next) haptic.medium();
		this.scope = next;
		this.state = { ...this.state, saveError: null };
		const refresh = this.schedule();
		try {
			await this.context!.updateConfig({ scope: next });
		} catch (error) {
			if (!this.disposed && request === this.saveRequest) {
				console.error('[today] scope save failed', error);
				this.state = { ...this.state, saveError: error };
			}
		}
		await refresh;
	}

	retry() {
		if (this.disposed || !this.controller || this.state.phase === 'loading') {
			return Promise.resolve();
		}
		this.queryDirty = true;
		++this.courseRequest;
		++this.paintRequest;
		return this.schedule();
	}

	dispose() {
		if (this.disposed) return;
		this.disposed = true;
		++this.courseRequest;
		++this.paintRequest;
		++this.saveRequest;
		this.unsubscribeSnapshot?.();
		this.unsubscribeConfig?.();
		this.controller = undefined;
		this.snapshot = null;
		this.hits = [];
		this.courseEntries = [];
		this.paintByCourseKey = new Map();
		this.state = INITIAL_STATE;
	}
}

export function createTodayScreenController(): TodayScreenController {
	return new TodayScreenControllerImpl();
}
