import {
	callPluginServerJson,
	defineChronosPlugin,
	IPluginHttpService,
	ImportSlotError,
	type ChronosMountable
} from '@chronos/core';
import { mountableSvelteComponent } from '@chronos/ui-kit';
import { serverDefinition } from '../server/definition';
import { DEFAULT_CQUT_CAMPUS_ID } from './campus-period-times';
import { parseCqutScheduleData, type CqutScheduleRawInput } from './cqut-schedule-parser';
import CqutOnlineImportTab from './CqutOnlineImportTab.svelte';
import EduHtmlImportTab from './EduHtmlImportTab.svelte';
import {
	finalizeHtmlPreview,
	parseHtmlTimetable,
	type HtmlConfirmForm,
	type HtmlImportForm
} from './html-parser';
import {
	createCqutImportSchema,
	createHtmlConfirmSchema,
	createHtmlImportSchema,
	resolveCqutServerErrorMessage,
	SOURCE_CQUT_MESSAGES,
	type CqutImportForm
} from './messages';

export type { CqutCampusId } from './campus-period-times';
export {
	CQUT_CAMPUSES,
	CQUT_DEFAULT_CAMPUS_PERIOD_TIMES,
	DEFAULT_CQUT_CAMPUS_ID,
	getCampusApiName
} from './campus-period-times';
export type { CqutImportForm } from './messages';
export {
	parseCqutScheduleData,
	type CqutCampusScheduleMetadata,
	type CqutOnlineEventItem,
	type CqutOnlinePayloadData,
	type CqutScheduleRawInput
} from './cqut-schedule-parser';

export interface CreateCqutPluginOptions {
	onlineComponent?: ChronosMountable;
	htmlComponent?: ChronosMountable;
}

export function createCqutPlugin(options: CreateCqutPluginOptions = {}) {
	const {
		onlineComponent = mountableSvelteComponent(CqutOnlineImportTab),
		htmlComponent = mountableSvelteComponent(EduHtmlImportTab)
	} = options;

	return defineChronosPlugin({
		id: 'source-cqut',
		messages: SOURCE_CQUT_MESSAGES,
		nameKey: 'plugin.name',
		descriptionKey: 'plugin.description',
		category: 'source',
		order: 10,
		author: 'UE-DND',
		homepage: 'https://github.com/UE-DND/Chronos',
		allowedDomains: ['authserver.cqut.edu.cn', 'uis.cqut.edu.cn', 'timetable-cfc.cqut.edu.cn'],
		apply(ctx, t) {
			if (ctx.service(IPluginHttpService).supportsServer(serverDefinition.proxy.action)) {
				ctx.registerSlot<CqutImportForm>('import.source.tab', {
					id: 'cqut-online',
					title: () => t('import.online.tab.title'),
					order: 10,
					importKind: 'online',
					supportingText: () => t('import.online.tab.supporting'),
					component: onlineComponent,
					inputSchema: createCqutImportSchema(t),
					async executeImport(inputs, context) {
						const activeCtx = context ?? ctx;
						const username = inputs.username?.trim();
						const password = inputs.password;
						if (!username || !password?.trim())
							throw new ImportSlotError('unsupported', t('import.online.error.credentials'));
						activeCtx.actions.notify(t('import.online.notify.connecting'), 'info');
						const { response, body } = await callPluginServerJson<CqutScheduleRawInput>(
							activeCtx.service(IPluginHttpService),
							serverDefinition.proxy.action,
							{ account: username, password }
						);
						if (!response.ok || !body.ok)
							throw new ImportSlotError('network', resolveCqutServerErrorMessage(body, t));
						return parseCqutScheduleData(body.payload, username, DEFAULT_CQUT_CAMPUS_ID, t);
					}
				});
			}

			ctx.registerSlot<HtmlImportForm & HtmlConfirmForm>('import.source.tab', {
				id: 'edu-html',
				title: () => t('import.html.tab.title'),
				order: 30,
				importKind: 'file',
				supportingText: () => t('import.html.tab.supporting'),
				component: htmlComponent,
				inputSchema: createHtmlImportSchema(t),
				confirmSchema: createHtmlConfirmSchema(t),
				confirmDefaultInput: { campusId: DEFAULT_CQUT_CAMPUS_ID, termStartDate: '' },
				validateConfirmInputs: (inputs) =>
					inputs.termStartDate?.trim() ? null : t('import.html.error.termStartRequired'),
				finalizePreview: (preview, inputs) => finalizeHtmlPreview(preview, inputs, t),
				async executeImport(inputs) {
					if (!inputs.file)
						throw new ImportSlotError('no-data', t('import.html.error.invalidFile'));
					return parseHtmlTimetable(inputs.file, { campusId: DEFAULT_CQUT_CAMPUS_ID, t });
				}
			});
		}
	});
}

export const cqutPlugin = createCqutPlugin();

export { mergeWeekPayloads, resolveWeeksToFetch } from './week-merge';
export type {
	OnlineScheduleEvent,
	OnlineSchedulePayload,
	OnlineScheduleWeekDay
} from './week-merge';
export {
	createHtmlImportSchema,
	createHtmlConfirmSchema,
	createCqutImportSchema,
	SOURCE_CQUT_MESSAGES
} from './messages';
export { parseHtmlTimetable, finalizeHtmlPreview } from './html-parser';
export type { HtmlImportForm, HtmlConfirmForm } from './html-parser';
