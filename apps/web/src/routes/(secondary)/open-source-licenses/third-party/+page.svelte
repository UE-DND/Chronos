<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import StaticFetchView from '#lib/components/ui/StaticFetchView.svelte';

	interface ThirdPartyLicense {
		name: string;
		license: string;
	}
</script>

<SecondaryPageShell
	title={hostT('route.licenseThirdParty')}
	backFallback={{ kind: 'route', href: '/open-source-licenses' }}
>
	<StaticFetchView
		path="/licenses/third-party.json"
		parse={(response) => response.json() as Promise<ThirdPartyLicense[]>}
		errorFallback={hostT('about.licenses.thirdParty.loadFailed')}
		isEmpty={(licenses) => licenses.length === 0}
		emptyTitle={hostT('about.licenses.thirdParty.empty.title')}
		emptyDescription={hostT('about.licenses.thirdParty.empty.desc')}
	>
		{#snippet children(licenses)}
			<ul class="flex flex-col divide-y divide-outline-variant/60">
				{#each licenses as entry (entry.name)}
					<li class="flex flex-col gap-0.5 py-3">
						<span class="text-title-small text-on-surface">{entry.name}</span>
						<span class="text-body-small text-supporting text-on-surface-variant"
							>{entry.license}</span
						>
					</li>
				{/each}
			</ul>
		{/snippet}
	</StaticFetchView>
</SecondaryPageShell>
