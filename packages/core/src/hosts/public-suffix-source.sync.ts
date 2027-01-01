import { PUBLIC_SUFFIX_RULES } from './public-suffix-rules.generated.ts';

let publicSuffixRules: Set<string> | undefined;

export function getPublicSuffixRulesSync(): ReadonlySet<string> {
	return (publicSuffixRules ??= new Set(PUBLIC_SUFFIX_RULES.split('\n')));
}

export function ensurePublicSuffixRulesLoaded(): Promise<void> {
	getPublicSuffixRulesSync();
	return Promise.resolve();
}
