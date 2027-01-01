<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import UiBottomSheet from '@chronos/ui-kit/overlay/BottomSheet.svelte';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { getOverlayHistoryPort } from '#lib/navigation/nav-coordinator.ts';

	const historyPort = getOverlayHistoryPort();
	const instanceId = $props.id();

	let {
		open = $bindable(false),
		dragDismissAria,
		overlayId,
		...rest
	}: Omit<ComponentProps<typeof UiBottomSheet>, 'historyPort'> = $props();
</script>

<UiBottomSheet
	bind:open
	dragDismissAria={dragDismissAria ?? hostT('ui.bottomSheet.dragDismissAria')}
	overlayId={overlayId ?? `bottom-sheet-${instanceId}`}
	{historyPort}
	{...rest}
/>
