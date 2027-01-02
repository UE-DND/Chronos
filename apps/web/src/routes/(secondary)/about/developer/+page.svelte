<script lang="ts">
	import { snackbarKey } from '#lib/components/ui/snackbar-state.svelte.ts';
	import type { AppLocale } from '@chronos/core';
	import { Radio } from '@chronos/ui-kit';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import SecondaryPageShell from '#lib/components/SecondaryPageShell.svelte';
	import MarkdownContent from '#lib/content/MarkdownContent.svelte';
	import { trackEvent } from '#lib/client/analytics.ts';
	import { getAppEngine, getAppController } from '#lib/services/app-engine.ts';
	import { APP_LOCALES, applySessionAppLocale, normalizeAppLocale } from '#lib/i18n/locale-sync.ts';
	import MineSection from '#lib/components/mine/MineSection.svelte';
	import MineRow from '#lib/components/mine/MineRow.svelte';
	import { haptic } from '#lib/haptic/haptic.ts';

	const controller = getAppController();
	const activeLocale = $derived(normalizeAppLocale(controller.locale));

	function selectLocale(locale: AppLocale) {
		haptic.light();
		trackEvent('settings_locale_change', { locale });
		void applySessionAppLocale(getAppEngine(), locale).catch(() => {
			snackbarKey('common.loadFailed');
		});
	}
</script>

<SecondaryPageShell
	title={hostT('route.developer')}
	backFallback={{ kind: 'route', href: '/about' }}
>
	<div class="flex flex-col gap-5 px-4 py-2">
		<MineSection title={hostT('display.section.locale')}>
			{#each APP_LOCALES as option (option.id)}
				{const selected = $derived(activeLocale === option.id)}
				<MineRow
					label={true}
					title={hostT(option.id === 'en' ? 'display.locale.en' : 'display.locale.zh-cn')}
					onclick={(event) => {
						event.preventDefault();
						selectLocale(option.id);
					}}
				>
					{#snippet trailing()}
						<Radio name="developer-app-locale" checked={selected} />
					{/snippet}
				</MineRow>
			{/each}
		</MineSection>

		<MarkdownContent
			markdown={hostT('developer.markdown')}
			class="markdown-prose markdown-prose--developer prose prose-sm max-w-none dark:prose-invert"
		/>
	</div>
</SecondaryPageShell>
