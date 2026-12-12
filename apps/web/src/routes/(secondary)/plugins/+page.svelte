<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import PluginsScreen from '#lib/components/plugins/PluginsScreen.svelte';
</script>

<SecondaryPageShell
	title={hostT('route.plugins')}
	backFallback={{ kind: 'shell', tab: 'mine' }}
	flush
>
	<PluginsScreen />
</SecondaryPageShell>
