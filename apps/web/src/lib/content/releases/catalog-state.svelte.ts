import { formatFullDate, type AppResult } from '@chronos/core';
import { normalizeReleaseTag, type Release } from './release';
import { createLocalReleaseCatalog, type ReleaseCatalog } from './local-catalog';

function createAsyncCatalogState<T, K extends string>(
	key: K,
	empty: T,
	fetchValue: () => Promise<AppResult<T>>
) {
	let loading = $state(true);
	let value = $state<T>(empty);
	let errorMessage = $state<string | null>(null);

	const state = $derived({ loading, [key]: value, errorMessage } as {
		loading: boolean;
		errorMessage: string | null;
	} & Record<K, T>);

	return {
		get state() {
			return state;
		},
		async load() {
			loading = true;
			errorMessage = null;
			const result = await fetchValue();
			loading = false;
			if (result.ok) {
				value = result.value;
			} else {
				value = empty;
				errorMessage = result.error.message;
			}
		}
	};
}

export function createReleaseListState(catalog: ReleaseCatalog = createLocalReleaseCatalog()) {
	return createAsyncCatalogState<Release[], 'releases'>('releases', [], () =>
		catalog.listReleases()
	);
}

export type ReleaseListStateController = ReturnType<typeof createReleaseListState>;

export function createReleaseDetailState(
	getTag: () => string,
	catalog: ReleaseCatalog = createLocalReleaseCatalog()
) {
	return createAsyncCatalogState<Release | null, 'release'>('release', null, () =>
		catalog.getRelease(normalizeReleaseTag(getTag()))
	);
}

export type ReleaseDetailStateController = ReturnType<typeof createReleaseDetailState>;

export function formatPublishedDate(value: string): string {
	if (!value) return '-';
	const [year, month, day] = value.split('-');
	return year && month && day ? formatFullDate(value) : value;
}
