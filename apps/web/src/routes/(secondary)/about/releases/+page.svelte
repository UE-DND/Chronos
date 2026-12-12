<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import {
		createReleaseListState,
		formatPublishedDate
	} from '#lib/content/releases/catalog-state.svelte.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import LoadingIndicator from '#lib/components/ui/LoadingIndicator.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import MineSection from '#lib/components/mine/MineSection.svelte';
	import MineRow from '#lib/components/mine/MineRow.svelte';
	import { InfoFill } from '#lib/icons/index.ts';

	const listState = createReleaseListState();

	onMount(() => {
		void listState.load();
	});
</script>

<SecondaryPageShell
	title={hostT('route.releases')}
	backFallback={{ kind: 'route', href: '/about/update' }}
>
	{#if listState.state.loading}
		<div class="flex min-h-[300px] items-center justify-center py-12">
			<LoadingIndicator />
		</div>
	{:else if listState.state.releases.length > 0}
		<MineSection title={hostT('about.release.list.heading')}>
			{#each listState.state.releases as release (release.tagName)}
				<MineRow
					title={release.name || release.tagName}
					supporting={formatPublishedDate(release.publishedAt)}
					href={resolve('/(secondary)/about/releases/[tag]', { tag: release.tagName })}
				/>
			{/each}
		</MineSection>
	{:else}
		<Card variant="filled" class="flex flex-col items-center gap-3 py-8 text-center">
			<InfoFill class="h-8 w-8 text-on-surface-variant" />
			<p class="text-body-medium text-danger">
				{listState.state.errorMessage ?? hostT('about.release.list.empty')}
			</p>
		</Card>
	{/if}
</SecondaryPageShell>
