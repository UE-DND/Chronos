<script lang="ts">
	import { tick } from 'svelte';
	import { PickerWheel, type PickerWheelOption } from '@chronos/ui-kit';
	import SheetPickerField from './SheetPickerField.svelte';

	let {
		label,
		value = '',
		options,
		placeholder,
		disabled = false,
		required = false,
		onValueChange,
		id
	}: {
		label: string;
		value?: string;
		options: PickerWheelOption[];
		placeholder: string;
		disabled?: boolean;
		required?: boolean;
		onValueChange?: (value: string) => void;
		id?: string;
	} = $props();

	const instanceId = $props.id();
	const fieldId = $derived(id ?? instanceId);
	const selectedLabel = $derived(options.find((option) => option.value === value)?.label ?? '');
	let open = $state(false);
	let draftValue = $state('');
	let wheel: PickerWheel | null = $state(null);

	function openPicker() {
		if (disabled || options.length === 0) return;
		draftValue = options.some((option) => option.value === value) ? value : options[0].value;
		open = true;
		void tick().then(() => wheel?.scrollToValue());
	}

	function confirmSelection() {
		const next = wheel?.commitDraft() ?? draftValue;
		if (next && next !== value) onValueChange?.(next);
		open = false;
	}
</script>

<SheetPickerField
	{label}
	id={fieldId}
	displayValue={selectedLabel || placeholder}
	hasValue={Boolean(selectedLabel)}
	bind:open
	disabled={disabled || options.length === 0}
	{required}
	onOpen={openPicker}
	onConfirm={confirmSelection}
>
	<div class="px-4 pt-1 pb-2">
		<PickerWheel
			bind:this={wheel}
			bind:value={draftValue}
			{options}
			{label}
			idPrefix={`wheel-select-${fieldId}`}
		/>
	</div>
</SheetPickerField>
