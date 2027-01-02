import { describe, expect, it, vi } from 'vite-plus/test';
import { ChronosEngine, type ReadonlyTimetable } from '../src';
import { createMockEnv, makeCourse, makeTimetable } from '../src/test-utils';

function gate() {
	let resolve!: () => void;
	const promise = new Promise<void>((release) => {
		resolve = release;
	});
	return { promise, resolve };
}

function setup() {
	const { env, timetables, triggerStorageChangeAsync } = createMockEnv({ clearAllData: true });
	const timetable = makeTimetable({
		name: 'Original',
		courses: [makeCourse({ id: 'math', name: 'Math' })]
	});
	timetables.set(timetable.id, timetable);
	const engine = new ChronosEngine({ env });
	return {
		engine,
		storage: env.storage,
		timetable,
		sync: () => triggerStorageChangeAsync({ type: 'timetable', key: timetable.id }),
		syncPreferences: () => triggerStorageChangeAsync({ type: 'preferences', key: 'themeMode' })
	};
}

describe('engine snapshots', () => {
	it('loads the committed timetable when an edit overtakes the initial snapshot', async () => {
		const { engine, storage, timetable } = setup();
		const started = gate();
		const held = gate();
		await storage.setActiveTimetableId(timetable.id);
		storage.hydrateSnapshot = async () => {
			const current = await storage.getTimetable(timetable.id);
			const list = await storage.listTimetables();
			if (current === timetable) {
				started.resolve();
				await held.promise;
			}
			return { current, list };
		};
		const loaded: string[] = [];
		engine.on('timetable:loaded', ({ timetable }) => {
			loaded.push(timetable.name);
		});
		try {
			const initializing = engine.init();
			await started.promise;
			await engine.updateTimetableDetails(timetable.id, { name: 'Edited' });
			held.resolve();
			await initializing;
			expect(loaded).toEqual(['Edited']);
			expect(engine.state.currentTimetable?.name).toBe('Edited');
			expect(engine.state.timetables[0].name).toBe('Edited');
		} finally {
			held.resolve();
			engine.dispose();
		}
	});

	it('keeps stored preferences and a new patch while committing a fallback selection', async () => {
		const { engine, storage } = setup();
		await storage.savePreferences({ analyticsEnabled: false });
		const started = gate();
		const held = gate();
		const select = storage.setActiveTimetableId.bind(storage);
		vi.spyOn(storage, 'setActiveTimetableId').mockImplementationOnce(async (id) => {
			started.resolve();
			await held.promise;
			await select(id);
		});
		try {
			const initializing = engine.init();
			await started.promise;
			await engine.updatePreferences({ locale: 'en' });
			held.resolve();
			await initializing;
			expect(engine.state.userPreferences).toMatchObject({ analyticsEnabled: false, locale: 'en' });
		} finally {
			held.resolve();
			engine.dispose();
		}
	});

	it('shares immutable selection and summary snapshots with every timetable listener', async () => {
		const { engine, timetable, sync } = setup();
		const seen: ReadonlyTimetable[] = [];
		const summaries: (readonly string[])[] = [];
		const accepted: boolean[] = [];
		const capture = ({ timetable }: { timetable: ReadonlyTimetable | null }) => {
			if (timetable) {
				seen.push(timetable);
				accepted.push(timetable === engine.state.currentTimetable);
			}
		};
		engine.on('timetable:loaded', capture);
		engine.on('timetable:switched', capture);
		engine.on('timetable:updated', capture);
		engine.on('timetables:updated', ({ timetables }) => {
			accepted.push(timetables === engine.state.timetables && Object.isFrozen(timetables));
			summaries.push(timetables.map(({ name }) => name));
		});
		try {
			await engine.init();
			timetable.name = 'Switched';
			await engine.switchTimetable(timetable.id);
			timetable.name = 'Synchronized';
			await sync();
			timetable.name = 'Later storage edit';
			await engine.deleteTimetable(timetable.id);
			expect(seen.map(({ name }) => name)).toEqual(['Original', 'Switched', 'Synchronized']);
			expect(summaries).toContainEqual(['Synchronized']);
			expect(summaries.at(-1)).toEqual([]);
			expect(accepted.every(Boolean)).toBe(true);
			for (const snapshot of seen)
				expect(Reflect.set(snapshot.courses[0].weeks, '0', 99)).toBe(false);
		} finally {
			engine.dispose();
		}
	});

	it('keeps a newer local commit when a cross-tab read finishes late', async () => {
		const { engine, storage, timetable, sync } = setup();
		const started = gate();
		const pending = gate();
		try {
			await engine.init();
			vi.spyOn(storage, 'getTimetable').mockImplementationOnce(async () => {
				started.resolve();
				await pending.promise;
				return timetable;
			});
			const syncing = sync();
			await started.promise;
			await engine.updateTimetableDetails(timetable.id, { name: 'Local edit' });
			pending.resolve();
			await syncing;
			expect(engine.state.currentTimetable?.name).toBe('Local edit');
			expect(engine.state.timetables[0].name).toBe('Local edit');
		} finally {
			pending.resolve();
			engine.dispose();
		}
	});

	it('publishes the current timetable and summaries from the same storage transaction on sync', async () => {
		const { engine, storage, timetable, sync } = setup();
		try {
			await engine.init();
			const current = { ...timetable, name: 'Committed' };
			storage.hydrateSnapshot = async () => ({
				current,
				list: [{ id: current.id, name: current.name, updatedAt: current.updatedAt }]
			});
			const observed: string[][] = [];
			engine.on('timetables:updated', ({ timetables }) => {
				observed.push([timetables[0].name, engine.state.currentTimetable?.name ?? '']);
			});
			await sync();
			expect(observed).toEqual([['Committed', 'Committed']]);
			await storage.setActiveTimetableId('');
			await sync();
			expect(engine.state.currentTimetable).toBeNull();
		} finally {
			engine.dispose();
		}
	});

	it('keeps the newer full snapshot when an edit read is overtaken by a storage notification', async () => {
		const { engine, storage, timetable, sync } = setup();
		const started = gate();
		const held = gate();
		storage.hydrateSnapshot = async (id) => {
			const current = await storage.getTimetable(id ?? timetable.id);
			const list = await storage.listTimetables();
			if (current?.name === 'Local commit') {
				started.resolve();
				await held.promise;
			}
			return { current, list };
		};
		try {
			await engine.init();
			const first = engine.updateTimetableDetails(timetable.id, { name: 'Local commit' });
			await started.promise;
			await storage.saveTimetable({ ...timetable, name: 'Later commit' });
			await sync();
			const accepted = engine.state;
			expect(accepted.currentTimetable?.name).toBe('Later commit');
			expect(accepted.timetables[0].name).toBe('Later commit');
			held.resolve();
			await first;
			expect(engine.state.currentTimetable).toBe(accepted.currentTimetable);
			expect(engine.state.timetables).toBe(accepted.timetables);
		} finally {
			held.resolve();
			engine.dispose();
		}
	});

	it('does not roll back newer courses when a previous post-commit read finishes late', async () => {
		const { engine, storage } = setup();
		const started = gate();
		const held = gate();
		try {
			await engine.init();
			const read = storage.getTimetable.bind(storage);
			vi.spyOn(storage, 'getTimetable')
				.mockImplementationOnce(read)
				.mockImplementationOnce(async (id) => {
					const stale = (await read(id))!;
					started.resolve();
					await held.promise;
					return stale;
				});
			const saving = engine.saveCourse(makeCourse({ id: 'second' }));
			await started.promise;
			await engine.saveCourse(makeCourse({ id: 'third' }));
			held.resolve();
			await saving;
			expect(engine.state.currentTimetable?.courses.map(({ id }) => id)).toEqual([
				'math',
				'second',
				'third'
			]);
		} finally {
			held.resolve();
			engine.dispose();
		}
	});

	it('clears derived clock and badge data and ignores preferences read before the reset', async () => {
		const { engine, storage, timetable, syncPreferences } = setup();
		timetable.academicConfig.startWeek = 3;
		timetable.academicConfig.periodTimes = [{ index: 1, startTime: '08:00', endTime: '08:45' }];
		engine.setVirtualNow(new Date('2026-04-01T08:30:00'));
		engine.badges.registerCourseBadge({
			id: 'name',
			getBadge: (course) => ({ id: 'name', text: course.name })
		});
		const held = gate();
		try {
			await engine.init();
			expect(engine.state.activeWeek).toBe(3);
			expect(engine.state.currentPeriodIndex).toBe(1);
			expect(engine.badges.getAll()['math'][0].text).toBe('Math');
			await storage.savePreferences({ themeMode: 'dark' });
			const before = await storage.getPreferences();
			vi.spyOn(storage, 'getPreferences').mockImplementationOnce(async () => {
				await held.promise;
				return before;
			});
			const syncing = syncPreferences();
			await engine.clearAllData();
			held.resolve();
			await syncing;
			expect(engine.state.activeWeek).toBe(1);
			expect(engine.state.currentPeriodIndex).toBeNull();
			expect(engine.badges.getAll()).toEqual({});
			expect(engine.state.userPreferences.themeMode).toBe('auto');
		} finally {
			held.resolve();
			engine.dispose();
		}
	});
});
