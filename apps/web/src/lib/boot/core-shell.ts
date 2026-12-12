import {
	DEFAULT_MINE_SECTION_ID,
	type ChronosEngine,
	type MineItemSlotContribution,
	type ShellIconRef
} from '@chronos/core';
import { pwaInstallController } from '#lib/client/pwa-install.svelte.ts';
import {
	CORE_SHELL_MESSAGE_KEYS,
	HOST_MESSAGES,
	type HostMessageKey
} from '#lib/i18n/host-messages.ts';

const CORE_SHELL_PLUGIN_ID = 'core-shell';

const pickShellMessages = (locale: 'zh-cn' | 'en') =>
	Object.fromEntries(CORE_SHELL_MESSAGE_KEYS.map((key) => [key, HOST_MESSAGES[locale][key]]));

const CORE_SHELL_MESSAGES = {
	'zh-cn': pickShellMessages('zh-cn'),
	en: pickShellMessages('en')
} as const;

const BOTTOM_TABS = [
	['timetable', 'tab.timetable', 10, 'view-week', 'view-week-fill', 'timetable'],
	['mine', 'tab.mine', 20, 'person', 'person-fill', 'mine']
] as const;

const MINE_SECTIONS = [
	['data-sync', 'section.data-sync', 10],
	['appearance-feedback', 'section.appearance-feedback', 30],
	[DEFAULT_MINE_SECTION_ID, 'section.app-support', 40]
] as const;

const MINE_ITEMS: ReadonlyArray<{
	id: string;
	sectionId: string;
	titleKey: HostMessageKey;
	href: string;
	icon: ShellIconRef;
	iconTone?: MineItemSlotContribution['iconTone'];
	order: number;
}> = [
	{
		id: 'manage-timetables',
		sectionId: 'data-sync',
		titleKey: 'item.manage-timetables',
		href: '/manage-timetables',
		icon: 'list-alt',
		iconTone: 'primary',
		order: 10
	},
	{
		id: 'import',
		sectionId: 'data-sync',
		titleKey: 'item.import',
		href: '/transfer/import',
		icon: 'download',
		iconTone: 'secondary',
		order: 10
	},
	{
		id: 'export',
		sectionId: 'data-sync',
		titleKey: 'item.export',
		href: '/transfer/export',
		icon: 'share',
		iconTone: 'tertiary',
		order: 20
	},
	{
		id: 'display',
		sectionId: 'appearance-feedback',
		titleKey: 'item.display',
		href: '/display-settings',
		icon: 'text-fields',
		iconTone: 'secondary',
		order: 20
	},
	{
		id: 'wallpaper',
		sectionId: 'appearance-feedback',
		titleKey: 'wallpaper.item',
		href: '/wallpaper',
		icon: 'wallpaper',
		order: 30
	},
	{
		id: 'feedback',
		sectionId: 'appearance-feedback',
		titleKey: 'item.feedback',
		href: '/feedback-settings',
		icon: 'vibrate',
		iconTone: 'tertiary',
		order: 10
	},
	{
		id: 'plugins',
		sectionId: DEFAULT_MINE_SECTION_ID,
		titleKey: 'item.plugins',
		href: '/plugins',
		icon: 'code',
		iconTone: 'secondary',
		order: 5
	},
	{
		id: 'install',
		sectionId: DEFAULT_MINE_SECTION_ID,
		titleKey: 'item.install',
		href: '/about/install',
		icon: 'add-home',
		iconTone: 'primary',
		order: 20
	},
	{
		id: 'about',
		sectionId: DEFAULT_MINE_SECTION_ID,
		titleKey: 'item.about',
		href: '/about',
		icon: 'info',
		iconTone: 'tertiary',
		order: 10
	}
];

export function registerHostShell(engine: ChronosEngine): void {
	engine.i18nCatalog.register(CORE_SHELL_PLUGIN_ID, CORE_SHELL_MESSAGES);
	const t = (key: string) => engine.translateForPlugin(CORE_SHELL_PLUGIN_ID, key);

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
	for (const { titleKey, ...item } of MINE_ITEMS) {
		engine.slots.register(
			'mine.item',
			{
				...item,
				title: () => t(titleKey),
				...(item.id === 'install'
					? {
							supporting: () =>
								t(
									pwaInstallController.isStandalone
										? 'item.install.supporting.standalone'
										: pwaInstallController.isInstalledLocally
											? 'item.install.supporting.local'
											: 'item.install.supporting.prompt'
								)
						}
					: {})
			},
			'host.shell'
		);
	}
}
