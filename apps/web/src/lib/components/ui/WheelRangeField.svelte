<script lang="ts">
	import { tick } from 'svelte';
	import { PickerWheel, type PickerWheelOption } from '@chronos/ui-kit';
	import SheetPickerField from './SheetPickerField.svelte';

	let {
		label,
		startLabel,
		endLabel,
		startValue = '',
		endValue = '',
		options,
		placeholder,
		disabled = false,
		required = false,
		onValueChange,
		id
	}: {
		label: string;
		startLabel: string;
		endLabel: string;
		startValue?: string;
		endValue?: string;
		options: PickerWheelOption[];
		placeholder: string;
		disabled?: boolean;
		required?: boolean;
		onValueChange?: (startValue: string, endValue: string) => void;
		id?: string;
	} = $props();

	const instanceId = $props.id();
	const fieldId = $derived(id ?? instanceId);
	const startDisplay = $derived(options.find((option) => option.value === startValue)?.label ?? '');
	const endDisplay = $derived(options.find((option) => option.value === endValue)?.label ?? '');
	const hasSelection = $derived(Boolean(startDisplay && endDisplay));
	const availableEndOptions = $derived(
		options.filter((option) => Number(option.value) >= Number(draftStart))
	);
	let open = $state(false);
	let draftStart = $state('');
	let draftEnd = $state('');
	let startWheel: PickerWheel | null = $state(null);
	let endWheel: PickerWheel | null = $state(null);

	function openPicker() {
		if (disabled || options.length === 0) return;
		const has = (value: string) => options.some((option) => option.value === value);
		draftStart = has(startValue) ? startValue : options[0].value;
		draftEnd = has(endValue) && Number(endValue) >= Number(draftStart) ? endValue : draftStart;
		open = true;
		void tick().then(() => {
			startWheel?.scrollToValue();
			endWheel?.scrollToValue();
		});
	}

	function handleStartChange(next: string) {
		if (Number(draftEnd) >= Number(next)) return;
		draftEnd = next;
		void tick().then(() => endWheel?.scrollToValue());
	}

	function confirmSelection() {
		const nextStart = startWheel?.commitDraft() ?? draftStart;
		let nextEnd = endWheel?.commitDraft() ?? draftEnd;
		if (Number(nextEnd) < Number(nextStart)) nextEnd = nextStart;
		if (nextStart && nextEnd) onValueChange?.(nextStart, nextEnd);
		open = false;
	}
</script>

<SheetPickerField
	{label}
	id={fieldId}
	displayValue={hasSelection ? `${startDisplay} – ${endDisplay}` : placeholder}
	hasValue={hasSelection}
	bind:open
	disabled={disabled || options.length === 0}
	{required}
	onOpen={openPicker}
	onConfirm={confirmSelection}
>
	<div class="grid grid-cols-2 gap-3 px-4 pt-1 pb-2">
		<div class="flex min-w-0 flex-col gap-1">
			<span class="text-label-small px-1 text-center text-on-surface-variant">{startLabel}</span>
			<PickerWheel
				bind:this={startWheel}
				bind:value={draftStart}
				{options}
				label={`${label}·${startLabel}`}
				idPrefix={`wheel-range-start-${fieldId}`}
				onValueChange={handleStartChange}
			/>
		</div>
		<div class="flex min-w-0 flex-col gap-1">
			<span class="text-label-small px-1 text-center text-on-surface-variant">{endLabel}</span>
			<PickerWheel
				bind:this={endWheel}
				bind:value={draftEnd}
				options={availableEndOptions}
				label={`${label}·${endLabel}`}
				idPrefix={`wheel-range-end-${fieldId}`}
			/>
		</div>
	</div>
</SheetPickerField>
