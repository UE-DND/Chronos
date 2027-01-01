import type { AppLocale } from '@chronos/core';
import type { HostMessageKey } from './meta';

export function getSyncHostLocaleMessages(
	_locale: AppLocale
): Readonly<Record<HostMessageKey, string>> | undefined {
	return undefined;
}
