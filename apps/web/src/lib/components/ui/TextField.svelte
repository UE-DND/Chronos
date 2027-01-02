<script lang="ts">
	import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';

	let {
		label,
		id,
		value = $bindable(''),
		multiline = false,
		class: className = '',
		maxlength,
		...props
	}: {
		label: string;
		value?: string;
		multiline?: boolean;
		class?: string;
		maxlength?: number;
	} & HTMLInputAttributes &
		HTMLTextareaAttributes = $props();

	const instanceId = $props.id();
	const fieldId = $derived(id ?? instanceId);
</script>

<div class={['ui-form-field', multiline && 'ui-form-field--multiline', className]}>
	<label class="ui-field-label" for={fieldId}>{label}</label>
	{#if multiline}
		<textarea
			id={fieldId}
			class="ui-form-field-input"
			rows={3}
			{maxlength}
			enterkeyhint="enter"
			bind:value
			{...props}
		></textarea>
	{:else}
		<input id={fieldId} class="ui-form-field-input" type="text" {maxlength} bind:value {...props} />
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
