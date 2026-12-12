<script lang="ts" generics="T = string">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { staticPath } from '#lib/config/static-path.ts';
	import { connectivity } from '#lib/platform/connectivity.svelte.ts';
	import FetchErrorState from '#lib/components/ui/FetchErrorState.svelte';
	import LoadingIndicator from '#lib/components/ui/LoadingIndicator.svelte';

	let {
		path,
		parse = (response: Response) => response.text() as Promise<T>,
		errorFallback,
		isEmpty,
		emptyTitle,
		emptyDescription,
		children
	}: {
		path: string;
		parse?: (response: Response) => Promise<T>;
		errorFallback?: string;
		isEmpty?: (data: T) => boolean;
		emptyTitle?: string;
		emptyDescription?: string;
		children: Snippet<[T]>;
	} = $props();

	let loadState = $state<'loading' | 'ready' | 'error' | 'empty'>('loading');
	let data = $state.raw<T | undefined>(undefined);
	let errorMessage = $state('');
	let request: AbortController | null = null;

	function resolveError() {
		return !connectivity.isOnline
			? hostT('offline.fetch.error')
			: (errorFallback ?? hostT('common.loadFailed'));
	}

	async function load() {
		request?.abort();
		const ac = new AbortController();
		request = ac;
		loadState = 'loading';
		errorMessage = '';

		try {
			const response = await fetch(staticPath(path), { signal: ac.signal });
			if (ac.signal.aborted) return;
			if (!response.ok) {
				errorMessage = resolveError();
				loadState = 'error';
				return;
			}
			const parsed = await parse(response);
			if (ac.signal.aborted) return;
			data = parsed;
			loadState = isEmpty?.(parsed) ? 'empty' : 'ready';
		} catch {
			if (ac.signal.aborted) return;
			errorMessage = resolveError();
			loadState = 'error';
		}
	}

	onMount(() => {
		void load();
		return () => request?.abort();
	});
</script>

{#if loadState === 'loading'}
	<div class="flex items-center justify-center py-12">
		<LoadingIndicator />
	</div>
{:else if loadState === 'error'}
	<FetchErrorState offline={!connectivity.isOnline} description={errorMessage} onRetry={load} />
{:else if loadState === 'empty'}
	<FetchErrorState title={emptyTitle} description={emptyDescription} />
{:else if data !== undefined}
	{@render children(data)}
{/if}
