import { en } from './en';
import { zhCn } from './zh-cn';
import {
	CORE_SHELL_MESSAGE_KEYS,
	CORE_SHELL_PLUGIN_ID,
	HOST_UI_PLUGIN_ID,
	type HostMessageKey
} from './meta';

export const HOST_MESSAGES = { 'zh-cn': zhCn, en } as const satisfies {
	'zh-cn': Readonly<Record<keyof typeof en, string>>;
	en: Readonly<Record<keyof typeof zhCn, string>>;
};

export {
	CORE_SHELL_MESSAGE_KEYS,
	CORE_SHELL_PLUGIN_ID,
	HOST_UI_PLUGIN_ID,
	en,
	zhCn,
	type HostMessageKey
};
