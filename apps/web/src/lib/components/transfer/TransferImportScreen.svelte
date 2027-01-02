<script lang="ts">
	import { appRouteHref } from '#lib/navigation/routes.ts';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import { resolveLocalizedText } from '@chronos/core';
	import { trackEvent } from '#lib/client/analytics.ts';
	import type { TransferStateController } from '#lib/transfer/transfer-state.svelte.ts';
	import { SegmentedControl } from '@chronos/ui-kit';
	import { snackbar } from '#lib/components/ui/snackbar-state.svelte.ts';
	import { getAppController } from '#lib/services/app-engine.ts';
	import { focusSegmentByKey } from '@chronos/ui-kit/components/segmented-control.ts';

	import {
		MountableSlotOutlet,
		SchemaForm,
		createPluginUiProps,
		createImportTabTransfer
	} from '@chronos/ui-kit';

	let {
		transfer,
		onContinue
	}: {
		transfer: TransferStateController;
		onContinue: () => void;
	} = $props();

	const controller = getAppController();
	const instanceId = $props.id();
	const panelId = `${instanceId}-source-panel`;
	const availableSlots = $derived(controller.getSlots('import.source.tab'));
	const importSegments = $derived(
		availableSlots.map((slot, index) => ({
			value: slot.id,
			label: resolveLocalizedText(slot.title),
			id: `${instanceId}-source-${index}`,
			controls: panelId
		}))
	);
	const activeSlot = $derived(
		availableSlots.find((slot) => slot.id === transfer.state.selectedSlotId) ?? availableSlots[0]
	);
	const activeSlotId = $derived(activeSlot?.id ?? '');
	const activeSegment = $derived(importSegments.find((segment) => segment.value === activeSlotId));
	const pluginProps = $derived.by(() => {
		if (!activeSlot) return undefined;
		const owner = controller.resolveSlotOwner('import.source.tab', activeSlot.id);
		const ui = owner && createPluginUiProps(controller, owner);
		if (!ui) return undefined;
		const { context } = ui;
		return {
			...ui,
			transfer: createImportTabTransfer(transfer, activeSlot.id, context),
			onContinue: () => {
				if (!context.signal.aborted) onContinue();
			}
		};
	});
	const useSegmentedTabs = $derived(availableSlots.length > 0 && availableSlots.length <= 3);
	const useScrollableTabs = $derived(availableSlots.length > 3);

	let schemaFormValues = $state<Record<string, unknown>>({});
	let schemaLoading = $state(false);

	function handleSourceChange(slotId: string) {
		transfer.setSelectedSlotId(slotId);
		trackEvent('import_source_select', { slotId });
	}

	async function handleSchemaSubmit() {
		if (!activeSlot) return;
		schemaLoading = true;
		try {
			const ok = await transfer.previewWithSlot(activeSlot.id, schemaFormValues);
			if (ok) onContinue();
			else if (transfer.state.errorMessage) snackbar(transfer.state.errorMessage);
		} finally {
			schemaLoading = false;
		}
	}
</script>

<div class="mx-auto flex w-full max-w-lg flex-col gap-5 py-1">
	<p class="text-body-medium text-center text-on-surface-variant">
		{hostT('transfer.import.intro')}
	</p>

	{#if useSegmentedTabs}
		<SegmentedControl
			segments={importSegments}
			value={activeSlotId}
			ariaLabel={hostT('transfer.import.sourcesAria')}
			onValueChange={handleSourceChange}
		/>
	{:else if useScrollableTabs}
		<div
			class="flex w-full gap-2 overflow-x-auto pb-1"
			role="tablist"
			aria-label={hostT('transfer.import.sourcesAria')}
		>
			{#each availableSlots as slot, index (slot.id)}
				{const title = $derived(resolveLocalizedText(slot.title))}
				{const badge = $derived(resolveLocalizedText(slot.badge))}
				{const isSelected = $derived(activeSlotId === slot.id)}
				<button
					type="button"
					id={importSegments[index].id}
					role="tab"
					aria-controls={panelId}
					aria-selected={isSelected}
					tabindex={isSelected ? 0 : -1}
					class="ui-segmented-tab text-label-large relative flex shrink-0 items-center gap-1.5 rounded-control px-4 py-2 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 {isSelected
						? 'bg-secondary-container text-on-secondary-container'
						: 'bg-surface-variant/40 text-on-surface-variant hover:bg-surface-variant/70 hover:text-on-surface'}"
					onclick={() => handleSourceChange(slot.id)}
					onkeydown={(event) => {
						const nextIndex = focusSegmentByKey(event, index);
						if (nextIndex === null || nextIndex === index) return;
						const next = availableSlots[nextIndex];
						if (next) handleSourceChange(next.id);
					}}
				>
					<span>{title}</span>
					{#if badge}
						<span
							class="text-label-small rounded-control px-1.5 py-0.5 text-[10px] leading-none {isSelected
								? 'bg-primary text-on-primary'
								: 'bg-outline-variant text-on-surface-variant'}"
						>
							{badge}
						</span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}

	<div
		id={panelId}
		class="w-full"
		role={activeSlot ? 'tabpanel' : undefined}
		aria-labelledby={activeSegment?.id}
	>
		{#if activeSlot?.component && pluginProps}
			<MountableSlotOutlet component={activeSlot.component} props={pluginProps} class="w-full" />
		{:else if activeSlot?.inputSchema}
			<div class="ui-section-surface ui-section-surface--comfortable">
				<div class="ui-section-stack">
					<div>
						<h2 class="text-title-medium text-on-surface">
							{resolveLocalizedText(activeSlot.title)}
						</h2>
						{#if activeSlot.supportingText}
							<p class="text-body-small text-supporting mt-0.5 text-on-surface-variant">
								{resolveLocalizedText(activeSlot.supportingText)}
							</p>
						{/if}
					</div>
					<SchemaForm schema={activeSlot.inputSchema} bind:value={schemaFormValues} {controller} />
					<button
						type="button"
						class="ui-btn ui-btn-filled ui-btn-block"
						disabled={schemaLoading}
						onclick={handleSchemaSubmit}
					>
						{schemaLoading ? hostT('transfer.import.fetching') : hostT('transfer.import.submit')}
					</button>
				</div>
			</div>
		{:else}
			<div
				class="ui-section-surface ui-section-surface--comfortable text-center text-on-surface-variant"
			>
				{hostT('transfer.import.noPlugin')}
				<a class="ui-btn ui-btn-text mt-3" href={appRouteHref('/plugins')}>
					{hostT('transfer.import.installPlugin')}
				</a>
			</div>
		{/if}
	</div>
</div>
