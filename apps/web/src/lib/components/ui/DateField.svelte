<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { getOverlayHistoryPort } from '#lib/navigation/index.ts';
	import { getAppController } from '#lib/services/app-engine.ts';
	import { createHostDateFieldLabels } from '#lib/components/ui/host-form-labels.ts';
	import { DateField as UiDateField, appLocaleToBcp47 } from '@chronos/ui-kit';

	let {
		value = $bindable(''),
		labels,
		locale,
		...rest
	}: Omit<ComponentProps<typeof UiDateField>, 'historyPort'> = $props();

	const controller = getAppController();
</script>

<UiDateField
	historyPort={getOverlayHistoryPort()}
	bind:value
	labels={labels ?? createHostDateFieldLabels()}
	locale={locale ?? appLocaleToBcp47(controller.locale)}
	{...rest}
/>
