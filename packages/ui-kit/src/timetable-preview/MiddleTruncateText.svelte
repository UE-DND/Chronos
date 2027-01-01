<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { attachMiddleTruncate } from '../utils/middle-truncate-batch';

	interface Props {
		text: string;
		class?: string;
		style?: string;
	}

	let { text, class: className = '', style = '' }: Props = $props();

	const truncateAttach: Attachment<HTMLElement> = (el) => {
		const handle = untrack(() => attachMiddleTruncate(el, { text, className, style }));
		$effect(() => handle.update({ text, className, style }));
		return () => handle.dispose();
	};
</script>

<span
	class="block min-w-0 overflow-hidden break-all whitespace-normal {className}"
	{style}
	{@attach truncateAttach}
></span>
