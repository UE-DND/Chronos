<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import type { createPluginsScreen } from './plugins-screen.svelte';
	import type { PluginManifest } from '@chronos/core';
	import type { PluginInstallTask } from '#lib/services/official-plugins/install-queue.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { CheckCircleFill, Close, Refresh } from '#lib/icons/index.ts';

	let {
		screen,
		manifest,
		pluginName,
		manifestUrl,
		needsUpdate = false,
		task
	}: {
		screen: ReturnType<typeof createPluginsScreen>;
		manifest: PluginManifest;
		pluginName: string;
		manifestUrl?: string;
		needsUpdate?: boolean;
		task?: PluginInstallTask;
	} = $props();

	const installed = $derived(screen.isInstalled(manifest.id));
	const disabled = $derived(screen.state.installationFrozen);
	function onInstall() {
		screen.install(manifest, manifestUrl);
	}
	function onCancel() {
		screen.cancel(manifest.id);
	}

	// Circular progress parameters: r=11, circumference = 2 * pi * 11 ≈ 69.115
	const CIRCLE_RADIUS = 11;
	const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

	const percent = $derived(task?.progress.percent ?? 0);
	const strokeOffset = $derived(CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, percent)) / 100));

	const stageText = $derived.by(() => {
		const status = task?.status;
		if (status === 'downloading') return `${percent}%`;
		if (status === 'verifying' || status === 'installing') return hostT(`plugins.status.${status}`);
		return null;
	});
</script>

<div class="flex items-center justify-end">
	{#if stageText !== null}
		<div class="flex items-center gap-2">
			<span class="text-caption font-mono text-[11px] text-primary">
				{stageText}
			</span>
			<div class="group relative size-8">
				<div
					role="progressbar"
					aria-label={hostT('plugins.progress.label', { name: pluginName.trim() || manifest.id })}
					aria-valuenow={percent}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-valuetext={stageText}
					class="pointer-events-none absolute inset-0"
				>
					<svg class="size-8 -rotate-90" viewBox="0 0 28 28" aria-hidden="true">
						<!-- Background track -->
						<circle
							cx="14"
							cy="14"
							r={CIRCLE_RADIUS}
							fill="none"
							stroke="currentColor"
							stroke-width="2.5"
							class="text-surface-variant/80"
						/>
						<!-- Active progress arc -->
						<circle
							cx="14"
							cy="14"
							r={CIRCLE_RADIUS}
							fill="none"
							stroke="currentColor"
							stroke-width="2.5"
							stroke-linecap="round"
							stroke-dasharray={CIRCUMFERENCE}
							stroke-dashoffset={strokeOffset}
							class="plugin-progress-ring text-primary transition-[stroke-dashoffset] duration-200"
						/>
					</svg>
				</div>
				<button
					type="button"
					aria-label={hostT('plugins.action.cancel')}
					title={hostT('plugins.action.cancel')}
					class="relative flex size-8 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-95"
					onclick={onCancel}
				>
					<!-- Stop square in center -->
					<span
						class="size-2.5 rounded-[2px] bg-primary transition-transform group-hover:scale-110"
					></span>
				</button>
			</div>
		</div>
	{:else if task?.status === 'queued'}
		<div class="flex items-center gap-1.5">
			<span class="text-caption text-[11px] text-on-surface-variant">
				{hostT('plugins.status.queued')}
			</span>
			<button
				type="button"
				class="ui-row-state flex size-7.5 cursor-pointer items-center justify-center rounded-full border border-border/80 text-on-surface-variant transition-all active:scale-95"
				title={hostT('plugins.action.cancel')}
				aria-label={hostT('plugins.action.cancel')}
				onclick={onCancel}
			>
				<Close class="size-3.5" />
			</button>
		</div>
	{:else if task?.status === 'failed'}
		<div class="flex items-center gap-1.5">
			<span class="text-caption text-[10px] text-error" title={task.error}>
				{hostT('plugins.status.failed')}
			</span>
			<Button
				variant="outlined"
				class="h-7.5 border-error/50 px-2.5 text-xs text-error hover:bg-error/10 active:bg-error/20"
				{disabled}
				onclick={() => screen.retry(manifest.id)}
			>
				<Refresh class="mr-1 size-3" />
				{hostT('plugins.action.retry')}
			</Button>
		</div>
	{:else if installed && needsUpdate}
		<Button variant="outlined" {disabled} onclick={onInstall}>
			{hostT('plugins.action.update')}
		</Button>
	{:else if installed}
		<span
			class="text-label-large inline-flex h-7 min-h-7 min-w-24 shrink-0 items-center justify-center gap-1 rounded-full border border-transparent bg-primary-container/50 px-2.5 text-primary"
		>
			<CheckCircleFill class="size-3.5" />
			{hostT('plugins.badge.installed')}
		</span>
	{:else}
		<Button
			variant="filled"
			class="text-label-large h-7 !min-h-7 min-w-24 shrink-0 px-2.5"
			{disabled}
			onclick={onInstall}
		>
			{hostT('plugins.action.install')}
		</Button>
	{/if}
</div>

<style>
	@media (prefers-reduced-motion: reduce) {
		.plugin-progress-ring {
			transition: none;
		}
	}

	:global(:root.reduce-motion) .plugin-progress-ring {
		transition: none;
	}
</style>
