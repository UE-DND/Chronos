<script lang="ts">
	import type { PlacedCourseCapsule } from '@chronos/core';
	import MiddleTruncateText from './MiddleTruncateText.svelte';

	interface Props {
		item: PlacedCourseCapsule;
		badgeText?: string | null;
	}

	let { item, badgeText }: Props = $props();
</script>

{#if badgeText}
	<span class="mb-0.5 flex w-full shrink-0 justify-center">
		<span
			class="max-w-full rounded-lg px-1.5 py-0.5 whitespace-nowrap"
			style:background-color="color-mix(in srgb, currentColor 12%, transparent)"
			style:color="color-mix(in srgb, currentColor 80%, transparent)"
			style:font-size="{item.scale.badgePx}px"
		>
			{badgeText}
		</span>
	</span>
{/if}
<MiddleTruncateText
	text={item.course.name}
	class="min-h-0 flex-1 leading-tight font-semibold"
	style="font-size: {item.scale.titlePx}px"
/>
{#if item.locationLines.length > 0}
	<div
		class="mt-1.5 shrink-0 overflow-hidden leading-tight"
		style="color: color-mix(in srgb, currentColor 80%, transparent); font-size: {item
			.locationMetrics.fontPx}px; height: {item.locationMetrics.heightPx}px"
	>
		{#each item.locationLines as line, lineIndex (`${lineIndex}:${line}`)}
			<div class="truncate">{line}</div>
		{/each}
	</div>
{/if}
{#if item.teacher}
	<div
		class="mt-0.5 shrink-0 truncate leading-tight"
		style="color: color-mix(in srgb, currentColor 80%, transparent); font-size: {item.scale
			.detailPx}px"
	>
		{item.teacher}
	</div>
{/if}
