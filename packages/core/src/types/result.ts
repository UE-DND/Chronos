export type AppErrorKind =
	| 'Validation'
	| 'Auth'
	| 'Network'
	| 'DataFormat'
	| 'Security'
	| 'NotFound'
	| 'Unknown';

export type AppError = { kind: AppErrorKind; message: string; cause?: unknown };

const makeError =
	(kind: AppErrorKind) =>
	(message: string, cause?: unknown): AppError => ({
		kind,
		message,
		...(cause === undefined ? {} : { cause })
	});

export const AppError = {
	validation: makeError('Validation'),
	auth: makeError('Auth'),
	network: makeError('Network'),
	dataFormat: makeError('DataFormat'),
	security: makeError('Security'),
	notFound: makeError('NotFound'),
	unknown: (message: string, cause?: unknown): AppError => ({ kind: 'Unknown', message, cause })
};

export type AppResult<T> = { ok: true; value: T } | { ok: false; error: AppError };

export const success = <T>(value: T): AppResult<T> => ({ ok: true, value });
export const failure = (error: AppError): AppResult<never> => ({ ok: false, error });
