import { defineChronosPlugin, registerPluginScreen } from '@chronos/core';
import type { ChronosMountable } from '@chronos/core';
import { HOLIDAY_MESSAGES } from './messages';
import { HOLIDAY_PLUGIN_ID } from './constants';
import { activateHolidayCalendar } from './holiday-sync';

export interface CreateHolidayPluginOptions {
	screenComponent?: ChronosMountable;
}

export function createHolidayPlugin(options: CreateHolidayPluginOptions = {}) {
	return defineChronosPlugin({
		id: HOLIDAY_PLUGIN_ID,
		messages: HOLIDAY_MESSAGES,
		nameKey: 'plugin.name',
		descriptionKey: 'plugin.description',
		category: 'tool',
		toolGroup: 'utility',
		order: 45,
		author: 'Chronos',
		homepage: 'https://github.com/NateScarlet/holiday-cn',
		allowedDomains: ['fastly.jsdelivr.net', 'raw.githubusercontent.com'],
		async apply(ctx, t) {
			await activateHolidayCalendar(ctx);
			registerPluginScreen(ctx, t, {
				id: HOLIDAY_PLUGIN_ID,
				titleKey: 'screen.title',
				component: options.screenComponent,
				mineItem: {
					id: 'holiday-calendar',
					sectionId: 'data-sync',
					titleKey: 'mine.title',
					href: `/plugins/${HOLIDAY_PLUGIN_ID}`,
					icon: 'event',
					iconTone: 'secondary',
					order: 25
				}
			});
		}
	});
}

export { HOLIDAY_PLUGIN_ID } from './constants';
