<script lang="ts">
	import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';

	let {
		label,
		value = $bindable(''),
		multiline = false,
		rows = 3,
		id,
		type = 'text',
		class: className = '',
		maxlength,
		onValueChange,
		...props
	}: {
		label: string;
		value?: string;
		multiline?: boolean;
		rows?: number;
		id?: string;
		type?: HTMLInputElement['type'];
		class?: string;
		maxlength?: number;
		onValueChange?: (value: string) => void;
	} & HTMLInputAttributes &
		HTMLTextareaAttributes = $props();

	const instanceId = $props.id();
	const fieldId = $derived(id ?? instanceId);

	function handleInput(event: Event) {
		onValueChange?.((event.currentTarget as HTMLInputElement | HTMLTextAreaElement).value);
	}
</script>

<div class={['ui-form-field', multiline && 'ui-form-field--multiline', className]}>
	<label class="ui-field-label" for={fieldId}>{label}</label>
	{#if multiline}
		<textarea
			id={fieldId}
			class="ui-form-field-input"
			{rows}
			{maxlength}
			enterkeyhint="enter"
			bind:value
			oninput={handleInput}
			{...props}
		></textarea>
	{:else}
		<input
			id={fieldId}
			class="ui-form-field-input"
			{type}
			{maxlength}
			bind:value
			oninput={handleInput}
			{...props}
		/>
	{/if}
	{#if maxlength !== undefined}
		<span
			class={['ui-form-field-counter', value.length >= maxlength && 'ui-form-field-counter--limit']}
			aria-live="polite"
		>
			{value.length}/{maxlength}
		</span>
	{/if}
</div>
