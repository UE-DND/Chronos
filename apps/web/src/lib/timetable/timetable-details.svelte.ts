import type { ChronosUiController } from '@chronos/ui-kit';
import type { TimetableSettingsDraft } from '#lib/models/drafts.ts';
import { trackEvent } from '#lib/client/analytics.ts';
import { toSettingsDraft } from '#lib/timetable/timetable-mappers.ts';
import {
	validatePeriodTimes,
	currentWeekMonday,
	todayIsoDate,
	type ReadonlyTimetable
} from '@chronos/core';
import { defaultPeriodTimes } from '#lib/models/defaults.ts';
import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';

export class TimetableDetailsController {
	draft = $state<TimetableSettingsDraft | null>(null);
	isSaving = $state(false);
	private loadedTimetableId = $state<string | null>(null);

	constructor(
		private readonly controller: Pick<
			ChronosUiController,
			'currentTimetable' | 'updateTimetableDetails'
		>,
		private onDone: () => void | Promise<void>
	) {}

	loadFromTimetable(timetable: ReadonlyTimetable | null) {
		if (!timetable) {
			this.draft = null;
			this.loadedTimetableId = null;
			return;
		}
		if (this.loadedTimetableId === timetable.id) return;
		this.loadedTimetableId = timetable.id;
		this.draft = toSettingsDraft(timetable);
	}

	get periodsBlocked() {
		return (
			this.draft !== null && validatePeriodTimes(this.draft.academicConfig.periodTimes).length > 0
		);
	}

	get canSave() {
		return !this.isSaving && this.draft !== null && !this.periodsBlocked;
	}

	save = async () => {
		const timetable = this.controller.currentTimetable;
		if (!timetable || !this.draft || !this.canSave) return;
		this.isSaving = true;
		try {
			await this.controller.updateTimetableDetails(timetable.id, {
				name: this.draft.name,
				academicConfig: this.draft.academicConfig,
				importMetadata: this.draft.importMetadata.source
					? {
							source: this.draft.importMetadata.source,
							campusId: this.draft.importMetadata.campusId
						}
					: undefined
			});
			trackEvent('timetable_details_save');
			await this.onDone();
		} catch {
			snackbarKey('transfer.error.saveFailed', undefined, undefined, 4000, 'assertive');
		} finally {
			this.isSaving = false;
		}
	};

	resetToDefaultSettings = () => {
		if (!this.draft) return;
		trackEvent('timetable_details_reset');
		this.draft.academicConfig = {
			...this.draft.academicConfig,
			termStartDate: currentWeekMonday(todayIsoDate()),
			periodTimes: defaultPeriodTimes()
		};
	};
}
