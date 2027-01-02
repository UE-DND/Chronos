<script lang="ts">
	import type { ConfigSchema } from '@chronos/core';
	import { resolveLocalizedText } from '@chronos/core';
	import type { ChronosUiView } from '../reactivity/chronos-ui-controller';
	import TextField from './inputs/TextField.svelte';
	import Checkbox from './inputs/Checkbox.svelte';
	import SelectField from './inputs/SelectField.svelte';
	import FileField from './inputs/FileField.svelte';
	import DateField from '../form/DateField.svelte';
	import RadioGroupField from '../form/RadioGroupField.svelte';
	import type { DateFieldLabels } from '../form/date-field-utils';
	import { appLocaleToBcp47 } from '../form/date-field-utils';
	import { fromStore } from 'svelte/store';

	interface Props {
		schema: ConfigSchema<Record<string, unknown>>;
		value?: Record<string, unknown>;
		disabled?: boolean;
		controller?: ChronosUiView;
		onValueChange?: (value: Record<string, unknown>) => void;
		dateFieldLabels?: DateFieldLabels;
		dateFieldLocale?: string;
	}

	let {
		schema,
		value = $bindable(),
		disabled = false,
		controller,
		onValueChange,
		dateFieldLabels,
		dateFieldLocale
	}: Props = $props();

	const entries = $derived(Object.entries(schema));
	const resolvedValue = $derived(value ?? {});
	const ui = $derived(controller ? fromStore(controller.snapshot) : null);
	const resolvedDateFieldLocale = $derived(dateFieldLocale ?? appLocaleToBcp47(ui?.current.locale));

	function updateField(key: string, nextValue: unknown) {
		const next = { ...resolvedValue, [key]: nextValue };
		value = next;
		onValueChange?.(next);
	}
</script>

<div class="flex flex-col gap-4">
	{#each entries as [key, field] (key)}
		{#if !field.hidden}
			{const label = $derived(resolveLocalizedText(field.title))}
			{const description = $derived(resolveLocalizedText(field.description))}
			{#if field.type === 'string' || field.type === 'password' || field.type === 'number'}
				<TextField
					id="field-{key}"
					type={field.type === 'string' ? 'text' : field.type}
					{label}
					placeholder={resolveLocalizedText(field.placeholder)}
					{description}
					required={field.required}
					{disabled}
					value={resolvedValue[key] as string | number}
					oninput={(e) =>
						updateField(
							key,
							field.type === 'number'
								? e.currentTarget.value === ''
									? undefined
									: Number(e.currentTarget.value)
								: e.currentTarget.value
						)
					}
				/>
			{:else if field.type === 'boolean'}
				<Checkbox
					id="field-{key}"
					{label}
					{description}
					{disabled}
					checked={Boolean(resolvedValue[key])}
					onchange={(e) => updateField(key, e.currentTarget.checked)}
				/>
			{:else if field.type === 'select'}
				{const options = $derived(
					(field.options || []).map((opt) => ({
						label: resolveLocalizedText(opt.label),
						value: opt.value
					}))
				)}
				{#if field.presentation === 'radio'}
					<RadioGroupField
						id="field-{key}"
						name="field-{key}"
						{label}
						{description}
						required={field.required}
						{options}
						{disabled}
						value={resolvedValue[key] as string | number}
						onValueChange={(nextValue) => updateField(key, nextValue)}
					/>
				{:else}
					<SelectField
						id="field-{key}"
						{label}
						{description}
						required={field.required}
						{options}
						{disabled}
						value={resolvedValue[key] as string | number}
						onValueChange={(nextValue) => updateField(key, nextValue)}
					/>
				{/if}
			{:else if field.type === 'file'}
				<FileField
					id="field-{key}"
					{label}
					accept={field.accept}
					{description}
					required={field.required}
					{disabled}
					value={resolvedValue[key]}
					onValueChange={(val) => updateField(key, val)}
				/>
			{:else if field.type === 'date'}
				<DateField
					historyPort={controller?.overlayHistoryPort}
					id="field-{key}"
					{label}
					{description}
					required={field.required}
					variant="section"
					value={typeof resolvedValue[key] === 'string' ? resolvedValue[key] : ''}
					labels={dateFieldLabels}
					locale={resolvedDateFieldLocale}
					{disabled}
					onValueChange={(nextValue) => updateField(key, nextValue)}
				/>
			{/if}
		{/if}
	{/each}
</div>
