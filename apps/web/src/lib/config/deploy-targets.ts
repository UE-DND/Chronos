export type DeployTarget = 'vercel' | 'cloudflare' | 'pages' | 'mobile';
type DeployTargetBasePath = '' | `/${string}`;
type AdapterKind = 'vercel' | 'cloudflare' | 'static-pages' | 'static-spa';

export interface DeployTargetDefinition {
	readonly target: DeployTarget;
	readonly basePath: DeployTargetBasePath;
	readonly isMobile: boolean;
	readonly disablePwa: boolean;
	readonly defaultDeployment: string;
	readonly defaultProfile: string;
	readonly adapterKind: AdapterKind;
	readonly staticOutputDir: string;
	readonly supportsServerPlugins: boolean;
}

function serverTarget(
	target: 'vercel' | 'cloudflare',
	staticOutputDir: string
): DeployTargetDefinition {
	return {
		target,
		basePath: '',
		isMobile: false,
		disablePwa: false,
		defaultDeployment: 'chronos-default',
		defaultProfile: 'chronos-default',
		adapterKind: target,
		staticOutputDir,
		supportsServerPlugins: true
	};
}

function staticTarget(target: 'pages' | 'mobile'): DeployTargetDefinition {
	const isMobile = target === 'mobile';
	return {
		target,
		basePath: isMobile ? '' : '/Chronos',
		isMobile,
		disablePwa: isMobile,
		defaultDeployment: target,
		defaultProfile: 'chronos-default',
		adapterKind: isMobile ? 'static-spa' : 'static-pages',
		staticOutputDir: 'build',
		supportsServerPlugins: false
	};
}

export const DEPLOY_TARGET_DEFINITIONS: Record<DeployTarget, DeployTargetDefinition> = {
	vercel: serverTarget('vercel', '.vercel/output/static'),
	cloudflare: serverTarget('cloudflare', '.cloudflare/output/v1/workers/default/assets'),
	pages: staticTarget('pages'),
	mobile: staticTarget('mobile')
};

export function resolveDeployTarget(
	targetOrEnv?: string | Record<string, string | undefined>
): DeployTarget {
	const raw =
		typeof targetOrEnv === 'string'
			? targetOrEnv
			: (targetOrEnv?.CHRONOS_DEPLOY_TARGET ?? process.env.CHRONOS_DEPLOY_TARGET);

	if (!raw || raw === 'vercel') return 'vercel';
	if (raw === 'cloudflare') return 'cloudflare';
	if (raw === 'pages') return 'pages';
	if (raw === 'mobile') return 'mobile';

	throw new Error(
		`Unknown deploy target: "${raw}". Supported targets are: vercel, cloudflare, pages, mobile.`
	);
}

export function getDeployTargetDefinition(
	target: DeployTarget,
	basePath = process.env.CHRONOS_BASE_PATH
): DeployTargetDefinition {
	const def = DEPLOY_TARGET_DEFINITIONS[target];
	if (basePath === undefined) return def;
	if (def.isMobile && basePath !== '') throw new Error('Mobile deployment base must remain empty');
	if (def.target === 'cloudflare' && basePath !== '') {
		throw new Error('Cloudflare Workers deployment base must remain empty');
	}
	if (basePath !== '' && !/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+$/.test(basePath)) {
		throw new Error('CHRONOS_BASE_PATH must be empty or an absolute path without a trailing slash');
	}
	return { ...def, basePath: basePath as DeployTargetBasePath };
}
