<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import StaticFetchView from '#lib/components/ui/StaticFetchView.svelte';
</script>

<SecondaryPageShell
	title={hostT('route.licenseProject')}
	backFallback={{ kind: 'route', href: '/open-source-licenses' }}
>
	<StaticFetchView
		path="/licenses/project_license.txt"
		errorFallback={hostT('about.licenses.project.loadFailed')}
	>
		{#snippet children(licenseText)}
			<pre
				class="text-body-small text-supporting leading-relaxed whitespace-pre-wrap text-on-surface-variant"
				>{licenseText}</pre>
		{/snippet}
	</StaticFetchView>
</SecondaryPageShell>
