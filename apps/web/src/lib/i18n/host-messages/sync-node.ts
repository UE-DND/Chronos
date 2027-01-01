import type { AppLocale } from '@chronos/core';
import { en } from './en';
import { zhCn } from './zh-cn';
import type { HostMessageKey } from './meta';

export function getSyncHostLocaleMessages(
	locale: AppLocale
): Readonly<Record<HostMessageKey, string>> | undefined {
	return locale === 'en' ? en : zhCn;
}
