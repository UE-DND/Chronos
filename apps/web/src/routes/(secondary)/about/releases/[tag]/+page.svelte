<script lang="ts">
	import { onMount } from 'svelte';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import MarkdownContent from '#lib/content/MarkdownContent.svelte';
	import {
		createReleaseDetailState,
		formatPublishedDate
	} from '#lib/content/releases/catalog-state.svelte.ts';
	import { trackEvent } from '#lib/client/analytics.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import LoadingIndicator from '#lib/components/ui/LoadingIndicator.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import MineSection from '#lib/components/mine/MineSection.svelte';
	import AppHero from '#lib/components/AppHero.svelte';
	import HighlightRow from '#lib/components/ui/HighlightRow.svelte';
	import HighlightRowList from '#lib/components/ui/HighlightRowList.svelte';
	import { CalendarMonthFill, DescriptionFill, InfoFill } from '#lib/icons/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const detailState = createReleaseDetailState(() => params.tag);

	onMount(() => {
		trackEvent('release_detail_open', { tag: params.tag });
		void detailState.load();
	});
</script>

<SecondaryPageShell
	title={hostT('route.releaseDetail')}
	backFallback={{ kind: 'route', href: '/about/releases' }}
>
	{#if detailState.state.loading}
		<div class="flex min-h-[300px] items-center justify-center py-12">
			<LoadingIndicator />
		</div>
	{:else if detailState.state.release}
		<div class="flex flex-col gap-5 py-2">
			<AppHero title={detailState.state.release.name || detailState.state.release.tagName} />

			<HighlightRowList>
				<HighlightRow
					icon={DescriptionFill}
					title={hostT('about.release.detail.tag')}
					subtitle={detailState.state.release.tagName}
				/>
				<HighlightRow
					icon={CalendarMonthFill}
					title={hostT('about.release.detail.published')}
					subtitle={formatPublishedDate(detailState.state.release.publishedAt)}
				/>
			</HighlightRowList>

			<MineSection title={hostT('about.release.detail.changelog')} comfortable>
				<MarkdownContent
					markdown={detailState.state.release.body || hostT('about.release.detail.noBody')}
					class="markdown-prose markdown-prose--release prose prose-sm max-w-none dark:prose-invert"
				/>
			</MineSection>
		</div>
	{:else}
		<Card variant="filled" class="flex flex-col items-center gap-3 py-8 text-center">
			<InfoFill class="h-8 w-8 text-on-surface-variant" />
			<p class="text-body-medium text-danger">
				{detailState.state.errorMessage ?? hostT('about.release.detail.notFound')}
			</p>
		</Card>
	{/if}
</SecondaryPageShell>
