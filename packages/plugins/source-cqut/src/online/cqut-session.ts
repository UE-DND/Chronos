import type { HttpSessionRequestOptions, HttpSessionResponse } from '@chronos/core';
import type { Cookie, ICookieJar } from '@cqut-openproject/cas-sdk';
export type { Cookie, ICookieJar };

export interface CqutRequest extends HttpSessionRequestOptions {
	url: string;
}

export interface CqutResponse extends HttpSessionResponse {
	getSetCookie?(): string[];
}

export interface CqutSession {
	request(input: CqutRequest): Promise<CqutResponse>;
	createCasCookieJar(): ICookieJar;
	hasCookie(url: string, name: string): Promise<boolean>;
	dispose(): Promise<void>;
}
