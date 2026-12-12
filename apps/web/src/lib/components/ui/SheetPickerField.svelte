<script lang="ts">
	import type { Snippet } from 'svelte';
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import BottomSheet from './BottomSheet.svelte';

	let {
		label,
		displayValue,
		hasValue = false,
		open = $bindable(false),
		disabled = false,
		required = false,
		id,
		onOpen,
		onConfirm,
		children
	}: {
		label: string;
		displayValue: string;
		hasValue?: boolean;
		open?: boolean;
		disabled?: boolean;
		required?: boolean;
		id?: string;
		onOpen: () => void;
		onConfirm: () => void;
		children: Snippet;
	} = $props();

	const instanceId = $props.id();
	const fieldId = $derived(id ?? instanceId);
</script>

<div class="ui-form-field">
	<button
		type="button"
		id="{fieldId}-label"
		class="ui-field-label cursor-pointer border-0 bg-transparent p-0 text-left"
		{disabled}
		onclick={onOpen}
	>
		{label}
		{#if required}<span class="ml-0.5 text-error">*</span>{/if}
	</button>
	<button
		type="button"
		id={fieldId}
		class="ui-form-field-input ui-date-field-input"
		aria-labelledby="{fieldId}-label"
		aria-haspopup="dialog"
		aria-expanded={open}
		{disabled}
		onclick={onOpen}
	>
		<span
			class="ui-date-field-value text-body-large truncate text-left {hasValue
				? 'text-on-surface'
				: 'text-on-surface-variant'}"
		>
			{displayValue}
		</span>
		<span class="ui-date-field-trigger" aria-hidden="true">
			<svg class="size-5" viewBox="0 0 24 24" fill="currentColor">
				<path d="m7 10 5 5 5-5z" />
			</svg>
		</span>
	</button>
</div>

<BottomSheet bind:open title={label}>
	{@render children()}

	{#snippet footer()}
		<button
			type="button"
			class="text-label-large h-11 rounded-full px-5 text-on-surface-variant hover:bg-on-surface/5 active:bg-on-surface/10"
			onclick={() => (open = false)}
		>
			{hostT('common.cancel')}
		</button>
		<button
			type="button"
			class="text-label-large h-11 rounded-full bg-brand px-6 text-on-primary active:opacity-90"
			onclick={onConfirm}
		>
			{hostT('common.confirm')}
		</button>
	{/snippet}
</BottomSheet>
