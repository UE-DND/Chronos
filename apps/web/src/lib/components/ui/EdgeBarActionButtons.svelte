<script lang="ts">
	import Button from './Button.svelte';
	import type { EdgeBarAction } from '@chronos/ui-kit';
	import { resolveShellIcon } from '#lib/shell/resolve-shell-icon.ts';

	let {
		actions,
		orientation
	}: {
		actions: readonly EdgeBarAction[];
		orientation: 'horizontal' | 'vertical';
	} = $props();
</script>

{#snippet actionIcon(icon: EdgeBarAction['icon'], loading = false)}
	{#if loading}
		<svg
			class="edge-action-spinner size-5 animate-spin motion-reduce:animate-none"
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
		>
			<circle class="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" />
			<path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
		</svg>
	{:else if typeof icon === 'string'}
		{const resolved = $derived(resolveShellIcon(icon))}
		{#if resolved?.kind === 'component'}
			{const Icon = $derived(resolved.component)}
			<Icon class="size-6" />
		{/if}
	{:else}
		{const Icon = $derived(icon)}
		<Icon class="size-6" />
	{/if}
{/snippet}

<div class={['edge-actions flex w-full gap-2', { vertical: orientation === 'vertical' }]}>
	{#each actions as action (action.id)}
		{#if orientation === 'vertical'}
			<button
				type="button"
				disabled={action.disabled || action.loading}
				aria-busy={action.loading ?? false}
				aria-label={action.label}
				title={action.label}
				class="edge-action-icon-button {action.variant === 'danger' ? 'danger' : ''}"
				onclick={() => void action.onClick()}
			>
				<span
					class="edge-action-icon-shell {action.variant === 'danger'
						? 'danger'
						: action.variant === 'outlined'
							? 'outlined'
							: 'filled'}"
				>
					{@render actionIcon(action.icon, action.loading)}
				</span>
			</button>
		{:else}
			<Button
				variant={action.variant ?? 'filled'}
				disabled={action.disabled || action.loading}
				aria-busy={action.loading ?? false}
				aria-label={action.label}
				title={action.label}
				class="min-w-0 flex-1"
				onclick={() => void action.onClick()}
			>
				{#if action.showIconInPortrait || action.loading}
					{@render actionIcon(action.icon, action.loading)}
				{/if}
				{action.label}
			</Button>
		{/if}
	{/each}
</div>

<style>
	:global(:root.reduce-motion) .edge-action-spinner {
		animation: none;
	}

	.edge-actions.vertical {
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
	}

	.edge-action-icon-button {
		display: flex;
		width: 3.5rem;
		height: 3rem;
		align-items: center;
		justify-content: center;
		border: 0;
		background: transparent;
		color: var(--color-on-surface-variant);
		cursor: pointer;
		transition: background-color 120ms ease-out;
	}

	@media (hover: hover) and (pointer: fine) {
		.edge-action-icon-button:hover:not(:disabled) {
			color: var(--color-on-surface);
		}
	}

	.edge-action-icon-button:active:not(:disabled) {
		background-color: color-mix(in srgb, var(--color-on-surface) 10%, transparent);
	}

	.edge-action-icon-button.danger {
		color: var(--color-error);
	}

	.edge-action-icon-button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.edge-action-icon-button:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: -2px;
		border-radius: 0.75rem;
	}

	.edge-action-icon-shell {
		display: flex;
		width: 3rem;
		height: 2rem;
		align-items: center;
		justify-content: center;
		border-radius: 9999px;
	}

	.edge-action-icon-shell.filled {
		background: var(--color-primary-container);
		color: var(--color-on-primary-container);
	}

	.edge-action-icon-shell.danger {
		background: var(--color-error-container);
		color: var(--color-on-error-container);
	}
</style>
