import type {
	IAnalyticsService,
	ICoursePresentationService,
	IErrorCaptureService,
	IHostLinks,
	IHostNavigation,
	IHttpService,
	IRuntimeService,
	IStorageService,
	IVaultService
} from './services';

export type { Disposable, StorageChangeEvent } from './services';

export type PlatformType = 'web' | 'ios' | 'android' | 'node';

export interface ChronosEnv {
	hostLinks?: IHostLinks;
	readonly platform: PlatformType;
	http: IHttpService;
	storage: IStorageService;
	analytics?: IAnalyticsService;
	errorCapture?: IErrorCaptureService;
	vault?: IVaultService;
	runtime: Pick<IRuntimeService, 'sha256'>;
	navigation?: IHostNavigation;
	coursePresentation?: ICoursePresentationService;
}
