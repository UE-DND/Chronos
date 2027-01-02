<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		variant = 'standard',
		size = 'md',
		ariaLabel,
		disabled = false,
		onclick,
		children
	}: {
		variant?: 'standard' | 'tonal';
		size?: 'md' | 'sm';
		ariaLabel: string;
		disabled?: boolean;
		onclick: (event: MouseEvent) => void;
		children: Snippet;
	} = $props();
</script>

<button
	type="button"
	{disabled}
	{onclick}
	aria-label={ariaLabel}
	class={[
		'ui-icon-button ui-row-state inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-40',
		variant === 'tonal' ? 'text-on-surface-variant' : 'text-on-surface',
		size === 'sm' ? 'size-8' : 'size-11'
	]}
>
	{@render children()}
</button>
