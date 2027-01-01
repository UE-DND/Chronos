/** URL without embedded credentials, query string, or fragment. */
export function isBareUrl(url: URL): boolean {
	return !url.username && !url.password && !url.search && !url.hash;
}

/** HTTPS URL without embedded credentials, query string, or fragment. */
export function isBareHttpsUrl(url: URL): boolean {
	return url.protocol === 'https:' && isBareUrl(url);
}

/** Bare HTTPS origin: no credentials, query, fragment, or non-root path. */
export function isHttpsOrigin(url: URL): boolean {
	return isBareHttpsUrl(url) && url.pathname === '/';
}
