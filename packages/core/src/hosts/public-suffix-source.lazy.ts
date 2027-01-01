let publicSuffixRules: Set<string> | undefined;
let loadingRules: Promise<void> | undefined;

export function getPublicSuffixRulesSync(): ReadonlySet<string> {
	if (!publicSuffixRules) {
		throw new Error('Public suffix rules not loaded; call ensurePublicSuffixRulesLoaded() first');
	}
	return publicSuffixRules;
}

export function ensurePublicSuffixRulesLoaded(): Promise<void> {
	if (publicSuffixRules) return Promise.resolve();
	loadingRules ??= import('./public-suffix-rules.generated.ts').then(
		(module) => {
			publicSuffixRules = new Set(module.PUBLIC_SUFFIX_RULES.split('\n'));
		},
		(error) => {
			loadingRules = undefined;
			throw error;
		}
	);
	return loadingRules;
}
