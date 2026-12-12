import { defineChronosPlugin, registerPluginScreen } from '@chronos/core';
import type { ChronosMountable } from '@chronos/core';
import { parseStoredFrozenEpoch } from './clock';
import { CLOCK_PLUGIN_ID, CLOCK_STORAGE_KEY } from './constants';
import { CLOCK_MESSAGES } from './messages';

export interface CreateClockPluginOptions {
	screenComponent?: ChronosMountable;
}

export function createClockPlugin(options: CreateClockPluginOptions = {}) {
	return defineChronosPlugin({
		id: CLOCK_PLUGIN_ID,
		messages: CLOCK_MESSAGES,
		nameKey: 'plugin.name',
		category: 'tool',
		toolGroup: 'dev',
		order: 55,
		author: 'Chronos',
		homepage: 'https://github.com/UE-DND/Chronos',
		capabilities: ['clock'],
		async apply(ctx, t) {
			if (!ctx.clock) throw new Error('Clock capability is required');
			const stored = parseStoredFrozenEpoch(await ctx.storage.get(CLOCK_STORAGE_KEY));
			if (stored != null) ctx.clock.set(new Date(stored));

			registerPluginScreen(ctx, t, {
				id: CLOCK_PLUGIN_ID,
				titleKey: 'screen.title',
				component: options.screenComponent,
				mineItem: {
					id: 'clock',
					sectionId: CLOCK_PLUGIN_ID,
					titleKey: 'mine.title',
					href: `/plugins/${CLOCK_PLUGIN_ID}`,
					icon: 'schedule',
					iconTone: 'secondary',
					order: 40
				}
			});
		}
	});
}

export { CLOCK_PLUGIN_ID, CLOCK_STORAGE_KEY } from './constants';
