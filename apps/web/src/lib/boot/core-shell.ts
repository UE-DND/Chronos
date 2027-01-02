import {
	DEFAULT_MINE_SECTION_ID,
	type ChronosEngine,
	type MineItemSlotContribution
} from '@chronos/core';
import { pwaInstallController } from '#lib/client/pwa-install.svelte.ts';
import { CORE_SHELL_PLUGIN_ID, type HostMessageKey } from '#lib/i18n/host-messages/meta.ts';

const BOTTOM_TABS = [
	['timetable', 'tab.timetable', 10, 'view-week', 'view-week-fill', 'timetable'],
	['mine', 'tab.mine', 20, 'person', 'person-fill', 'mine']
] as const;

const MINE_SECTIONS = [
	['data-sync', 'section.data-sync', 10],
	['appearance-feedback', 'section.appearance-feedback', 30],
	[DEFAULT_MINE_SECTION_ID, 'section.app-support', 40]
] as const;

const MINE_ITEMS = [
	['manage-timetables', 'data-sync', 10, '/manage-timetables', 'list-alt', 'primary'],
	['import', 'data-sync', 10, '/transfer/import', 'download', 'secondary'],
	['export', 'data-sync', 20, '/transfer/export', 'share', 'tertiary'],
	['display', 'appearance-feedback', 20, '/display-settings', 'text-fields', 'secondary'],
	['wallpaper', 'appearance-feedback', 30, '/wallpaper', 'wallpaper'],
	['feedback', 'appearance-feedback', 10, '/feedback-settings', 'vibrate', 'tertiary'],
	['plugins', DEFAULT_MINE_SECTION_ID, 5, '/plugins', 'code', 'secondary'],
	['install', DEFAULT_MINE_SECTION_ID, 20, '/about/install', 'add-home', 'primary'],
	['about', DEFAULT_MINE_SECTION_ID, 10, '/about', 'info', 'tertiary']
] as const;

export function registerHostShell(engine: ChronosEngine): void {
	const t = (key: HostMessageKey) => engine.translateForPlugin(CORE_SHELL_PLUGIN_ID, key);

	for (const [id, labelKey, order, icon, iconFill, hostPanel] of BOTTOM_TABS) {
		engine.slots.register(
			'shell.bottom-bar.tab',
			{ id, label: () => t(labelKey), order, icon, iconFill, hostPanel },
			'host.shell'
		);
	}
	for (const [id, titleKey, order] of MINE_SECTIONS) {
		engine.slots.register('mine.section', { id, title: () => t(titleKey), order }, 'host.shell');
	}
	for (const [id, sectionId, order, href, icon, iconTone] of MINE_ITEMS) {
		const titleKey: HostMessageKey = id === 'wallpaper' ? 'wallpaper.item' : `item.${id}`;
		const item: MineItemSlotContribution = {
			id,
			sectionId,
			href,
			icon,
			order,
			title: () => t(titleKey)
		};
		if (iconTone) item.iconTone = iconTone;
		if (id === 'install') {
			item.supporting = () =>
				t(
					pwaInstallController.isStandalone
						? 'item.install.supporting.standalone'
						: pwaInstallController.isInstalledLocally
							? 'item.install.supporting.local'
							: 'item.install.supporting.prompt'
				);
		}
		engine.slots.register('mine.item', item, 'host.shell');
	}
}
