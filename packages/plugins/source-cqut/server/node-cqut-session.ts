import { fetch as undiciFetch, type RequestInit as UndiciRequestInit } from 'undici';
import type { CqutSession } from '../src/online';
import type { CookieJar } from './cookie-jar';
import { getCqutDispatcher } from './dispatcher';
import { FetchCqutSession } from './fetch-cqut-session';

const nodeFetch = (url: string, init: RequestInit): Promise<Response> =>
	undiciFetch(url, {
		...(init as unknown as UndiciRequestInit),
		headers: Object.fromEntries(new Headers(init.headers)),
		dispatcher: getCqutDispatcher()
	}) as unknown as Promise<Response>;

export class NodeCqutSession extends FetchCqutSession {
	constructor(jar?: CookieJar) {
		super(jar, nodeFetch);
	}
}

export function createCqutSession(): CqutSession {
	return new NodeCqutSession();
}
