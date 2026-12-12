import type { CqutRequest, CqutSession, ICookieJar } from '../online';
import { executeCqutPreview } from '../online';
import type { MobilePluginServerContext, MobilePluginServerModule } from '@chronos/core';

const NOOP_COOKIE_JAR: ICookieJar = {
	setCookie() {},
	setCookies() {},
	getCookieString: () => '',
	getCookies: () => [],
	clear() {}
};

async function createCqutSession(context: MobilePluginServerContext): Promise<CqutSession> {
	const httpSession = await context.createHttpSession();
	return {
		request: ({ url, ...rest }: CqutRequest) => httpSession.request(url, rest),
		createCasCookieJar: () => NOOP_COOKIE_JAR,
		hasCookie: (url, name) => httpSession.hasCookie(url, name),
		dispose: () => httpSession.dispose()
	};
}

export const mobilePluginServerModule: MobilePluginServerModule = {
	createHandlers: (context) => ({
		preview: (payload, options) =>
			executeCqutPreview(payload, () => createCqutSession(context), undefined, options)
	})
};
