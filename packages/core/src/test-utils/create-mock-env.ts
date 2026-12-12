import { vi } from 'vite-plus/test';
import { createCourse, type Course } from '../domain/course';
import { DEFAULT_USER_PREFERENCES } from '../domain/preferences';
import { createTimetable, type Timetable } from '../domain/timetable';
import type { ChronosEnv, StorageChangeEvent } from '../types/env';
import type { HttpResponse, ICoursePresentationService } from '../types/services';
import { createMockErrorCapture, type MockErrorCapture } from './create-mock-error-capture';

export interface MockEnvOptions {
	http?: Partial<ChronosEnv['http']>;
	storage?: Partial<ChronosEnv['storage']>;
	vault?: Partial<NonNullable<ChronosEnv['vault']>>;
	runtime?: Partial<ChronosEnv['runtime']>;
	errorCapture?: MockErrorCapture;
	platform?: ChronosEnv['platform'];
	coursePresentation?: ICoursePresentationService;
	clearAllData?: boolean;
}

export function makeHttpResponse(overrides: Partial<HttpResponse> = {}): HttpResponse {
	return {
		status: 200,
		statusText: 'OK',
		headers: {},
		ok: true,
		text: async () => '',
		json: async <T>() => undefined as T,
		bytes: async () => new Uint8Array(),
		...overrides
	};
}

export function makeCourse(overrides: Partial<Course> = {}): Course {
	return createCourse({
		id: 'course-1',
		name: '高等数学',
		teacher: '张老师',
		location: 'A101',
		dayOfWeek: 1,
		startPeriod: 1,
		endPeriod: 2,
		weeks: [1, 2, 3, 4],
		...overrides
	});
}

export function makeTimetable(
	overrides: Partial<Parameters<typeof createTimetable>[0]> = {}
): Timetable {
	return createTimetable({
		id: 'tt-1',
		name: '测试课表',
		courses: [],
		createdAt: 1000,
		updatedAt: 1000,
		...overrides
	});
}

export function createMockEnv(options: MockEnvOptions = {}) {
	const errorCapture = options.errorCapture ?? createMockErrorCapture();
	const timetables = new Map<string, Timetable>();
	let activeId: string | null = null;
	let prefs = { ...DEFAULT_USER_PREFERENCES };
	const kv = new Map<string, unknown>();
	const listeners = new Set<(e: StorageChangeEvent) => void>();

	const storage: ChronosEnv['storage'] = {
		getTimetable: async (id: string) => timetables.get(id) ?? null,
		listTimetables: async () =>
			Array.from(timetables.values()).map((t) => ({
				id: t.id,
				name: t.name,
				updatedAt: t.updatedAt
			})),
		saveTimetable: async (t: Timetable, opts?: { requireExisting?: boolean }) => {
			if (opts?.requireExisting && !timetables.has(t.id))
				throw new Error(`Timetable not found: ${t.id}`);
			timetables.set(t.id, t);
		},
		deleteTimetable: async (id: string) => {
			timetables.delete(id);
		},
		getActiveTimetableId: async () => activeId,
		setActiveTimetableId: async (id: string) => {
			activeId = id || null;
		},
		queryCourses: async () => [],
		getPreferences: async () => prefs,
		savePreferences: async (patch) => {
			prefs = { ...prefs, ...patch };
		},
		getPluginData: async <T>(pluginId: string, key: string): Promise<T | null> =>
			structuredClone((kv.get(`${pluginId}:${key}`) as T) ?? null),
		setPluginData: async <T>(pluginId: string, key: string, val: T): Promise<void> => {
			kv.set(`${pluginId}:${key}`, structuredClone(val));
			for (const listener of listeners) listener({ type: 'pluginData', key: `${pluginId}:${key}` });
		},
		deletePluginData: async (pluginId: string, key: string): Promise<void> => {
			kv.delete(`${pluginId}:${key}`);
			for (const listener of listeners) listener({ type: 'pluginData', key: `${pluginId}:${key}` });
		},
		clearPluginData: async (pluginId: string): Promise<void> => {
			for (const key of kv.keys()) {
				if (key.startsWith(`${pluginId}:`)) kv.delete(key);
			}
		},
		onChanged: (l: (e: StorageChangeEvent) => void) => {
			listeners.add(l);
			return { dispose: () => listeners.delete(l) };
		},
		...(options.clearAllData
			? {
					clearAllData: async () => {
						timetables.clear();
						activeId = null;
						prefs = { ...DEFAULT_USER_PREFERENCES };
						kv.clear();
					}
				}
			: {}),
		...options.storage
	};

	const env: ChronosEnv = {
		platform: options.platform ?? 'web',
		http: {
			request: vi.fn(),
			...options.http
		},
		storage,
		vault: {
			isSupported: async () => false,
			storeSecret: vi.fn(),
			getSecret: vi.fn(),
			removeSecret: vi.fn(),
			...options.vault
		},
		runtime: {
			sha256: async () => 'hash',
			...options.runtime
		},
		errorCapture
	};

	if (options.coursePresentation) {
		env.coursePresentation = options.coursePresentation;
	}

	return {
		env,
		errorCapture,
		timetables,
		kv,
		triggerStorageChange: (e: StorageChangeEvent) => {
			for (const l of listeners) l(e);
		},
		triggerStorageChangeAsync: async (e: StorageChangeEvent) => {
			await Promise.all([...listeners].map((l) => Promise.resolve(l(e))));
		}
	};
}
