import type { ChronosUiView } from './chronos-ui-controller';
import type { ChronosContext, ReadonlyTimetable } from '@chronos/core';

const FORWARDED_VIEW_KEYS = [
	'currentTimetable',
	'timetables',
	'activeWeek',
	'currentPeriodIndex',
	'activeThemeId',
	'activeIconThemeId',
	'userPreferences',
	'locale',
	'todayIso',
	'clockFrozen',
	'slotVersion',
	'courseBadges',
	'coursePaletteRevision',
	'calendarRevision'
] as const;

/** Construct the object crossing the plugin boundary explicitly; never expose the host controller. */
export function createChronosUiView(
	source: ChronosUiView,
	context?: Pick<ChronosContext, 'signal' | 'addDisposable'>
): ChronosUiView {
	const snapshot = Object.freeze<ChronosUiView['snapshot']>({
		subscribe(run, invalidate) {
			if (context?.signal.aborted) throw new Error('Plugin instance stopped');
			const unsubscribe = source.snapshot.subscribe(
				(value) => run(Object.freeze({ ...value, now: new Date(value.now) })),
				invalidate
			);
			let released = false;
			const release = () => {
				if (released) return;
				released = true;
				unsubscribe();
				context?.signal.removeEventListener('abort', release);
			};
			context?.signal.addEventListener('abort', release, { once: true });
			context?.addDisposable({ dispose: release });
			return release;
		}
	});
	const history = source.overlayHistoryPort;
	const overlayHistoryPort =
		history &&
		Object.freeze({
			openOverlay(id: string, dismiss: () => void) {
				if (context?.signal.aborted) throw new Error('Plugin instance stopped');
				const handle = history.openOverlay(id, dismiss);
				let released = false;
				const once = (fn: () => void) => () => {
					if (released) return;
					released = true;
					fn();
				};
				const publicHandle = Object.freeze({
					close: once(() => handle.close()),
					dispose: once(() => handle.dispose())
				});
				context?.addDisposable(publicHandle);
				return publicHandle;
			}
		});

	const view: Record<string, unknown> = {
		overlayHistoryPort,
		resolveHolidays: (timetable: ReadonlyTimetable) => source.resolveHolidays(timetable),
		translatePlugin: (pluginId: string, key: string, params?: Record<string, unknown>) =>
			source.translatePlugin(pluginId, key, params)
	};
	Object.defineProperties(view, {
		snapshot: { enumerable: true, get: () => snapshot },
		now: { enumerable: true, get: () => new Date(source.now) },
		...Object.fromEntries(
			FORWARDED_VIEW_KEYS.map((key) => [key, { enumerable: true, get: () => source[key] }])
		)
	});
	return Object.freeze(view) as unknown as ChronosUiView;
}
