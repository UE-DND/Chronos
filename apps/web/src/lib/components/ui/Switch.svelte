<script lang="ts">
	import { Switch } from 'bits-ui';
	import { haptic } from '#lib/haptic/haptic.ts';

	let {
		checked = $bindable(false),
		disabled = false,
		hapticOnChange = true,
		ariaLabel,
		onCheckedChange
	}: {
		checked?: boolean;
		disabled?: boolean;
		/** Fire light haptic when toggled. Disable for switches that manage haptic themselves. */
		hapticOnChange?: boolean;
		ariaLabel?: string;
		onCheckedChange?: (checked: boolean) => void;
	} = $props();

	function handleCheckedChange(checked: boolean) {
		if (hapticOnChange) {
			haptic.light();
		}
		onCheckedChange?.(checked);
	}
</script>

<Switch.Root
	bind:checked
	{disabled}
	aria-label={ariaLabel}
	onCheckedChange={handleCheckedChange}
	class="peer inline-flex h-8 w-[3.25rem] shrink-0 cursor-pointer items-center overflow-hidden rounded-switch-track border-2 border-transparent bg-outline p-0.5 transition-colors outline-none [--switch-travel:calc(3.25rem-1.75rem-0.5rem)] focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:bg-brand"
>
	<Switch.Thumb
		class="pointer-events-none block h-6 w-7 shrink-0 rounded-switch-thumb bg-white shadow-control transition-transform duration-200 ease-out data-[state=checked]:translate-x-[var(--switch-travel)] data-[state=unchecked]:translate-x-0"
	/>
</Switch.Root>
