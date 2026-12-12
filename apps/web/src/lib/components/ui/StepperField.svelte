<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { Add, Remove } from '#lib/icons/index.ts';

	let {
		label,
		value = $bindable(0),
		min = 0,
		max = 100,
		onchange,
		class: className = ''
	}: {
		label: string;
		value?: number;
		min?: number;
		max?: number;
		onchange?: (value: number) => void;
		class?: string;
	} = $props();

	function step(delta: number) {
		const next = Math.min(Math.max(value + delta, min), max);
		value = next;
		onchange?.(next);
	}
</script>

<div class={['ui-form-field ui-form-field--embedded', className]}>
	<span class="ui-field-label">{label}</span>
	<div class="flex items-center gap-1">
		<IconButton
			variant="tonal"
			size="sm"
			ariaLabel={hostT('ui.stepper.decrease', { label })}
			disabled={value <= min}
			onclick={() => step(-1)}
		>
			<Remove class="size-5" />
		</IconButton>
		<span class="text-body-large min-w-8 text-center tabular-nums">{value}</span>
		<IconButton
			variant="tonal"
			size="sm"
			ariaLabel={hostT('ui.stepper.increase', { label })}
			disabled={value >= max}
			onclick={() => step(1)}
		>
			<Add class="size-5" />
		</IconButton>
	</div>
</div>
