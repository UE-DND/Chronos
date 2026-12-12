<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import type { BackFallback } from '#lib/navigation/index.ts';
	import MarkdownContent from '#lib/content/MarkdownContent.svelte';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import StaticFetchView from '#lib/components/ui/StaticFetchView.svelte';

	let {
		title,
		backFallback,
		documentPath
	}: {
		title: string;
		backFallback: BackFallback;
		documentPath: string;
	} = $props();
</script>

<SecondaryPageShell {title} {backFallback}>
	<StaticFetchView path={documentPath} errorFallback={hostT('legal.loadFailed')}>
		{#snippet children(markdown)}
			<MarkdownContent
				{markdown}
				class="markdown-prose prose prose-sm max-w-none px-4 py-2 dark:prose-invert"
			/>
		{/snippet}
	</StaticFetchView>
</SecondaryPageShell>
