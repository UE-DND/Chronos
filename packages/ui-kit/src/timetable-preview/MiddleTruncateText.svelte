<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { truncateMiddleByFit } from '../utils/middle-truncate';
	import {
		getMiddleTruncateResult,
		setMiddleTruncateResult,
		subscribeMiddleTruncateFontChanges
	} from '../utils/middle-truncate-result-cache';

	const STYLE_KEYS = [
		'fontFamily',
		'fontSize',
		'fontWeight',
		'fontStyle',
		'fontStretch',
		'lineHeight',
		'fontVariationSettings',
		'fontFeatureSettings',
		'letterSpacing',
		'wordSpacing',
		'fontKerning',
		'textIndent',
		'wordBreak',
		'whiteSpace',
		'textTransform',
		'writingMode'
	] as const;

	interface Props {
		text: string;
		class?: string;
		style?: string;
	}

	let { text, class: className = '', style }: Props = $props();
	let node = $state<HTMLElement | null>(null);
	let boxWidth = 0;
	let boxHeight = 0;
	let lastInputKey = '';

	function boxSize(el: HTMLElement, entry?: ResizeObserverEntry) {
		if (entry) {
			const [box] = entry.contentBoxSize;
			return { width: box.inlineSize, height: box.blockSize };
		}
		const rect = el.getBoundingClientRect();
		return { width: rect.width, height: rect.height };
	}

	function apply(el: HTMLElement, width: number, height: number) {
		boxWidth = width;
		boxHeight = height;
		const content = text;
		const base = [content, style, className, width, height, window.devicePixelRatio];
		const inputKey = JSON.stringify(base);
		if (inputKey === lastInputKey) return;
		lastInputKey = inputKey;
		if (width <= 0 || height <= 0) {
			el.textContent = content;
			el.removeAttribute('title');
			return;
		}
		const computed = getComputedStyle(el);
		const key = JSON.stringify([...base, ...STYLE_KEYS.map((k) => computed[k])]);
		const cached = getMiddleTruncateResult(key);
		const display =
			cached ??
			truncateMiddleByFit(content, (candidate) => {
				el.textContent = candidate;
				return el.scrollHeight <= el.clientHeight + 0.5;
			});
		if (cached === undefined) setMiddleTruncateResult(key, display);
		if (el.textContent !== display) el.textContent = display;
		if (display !== content) el.title = content;
		else el.removeAttribute('title');
	}

	const truncateAttach: Attachment<HTMLElement> = (el) => {
		node = el;
		lastInputKey = '';
		let rafId = 0;
		const applyFrom = (entry?: ResizeObserverEntry) => {
			const { width, height } = boxSize(el, entry);
			apply(el, width, height);
		};
		const observer = new ResizeObserver((entries) => {
			cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => applyFrom(entries[0]));
		});
		const unsubscribeFonts = subscribeMiddleTruncateFontChanges(() => {
			lastInputKey = '';
			applyFrom();
		});
		observer.observe(el);
		const initial = boxSize(el);
		if (initial.width > 0 && initial.height > 0) apply(el, initial.width, initial.height);
		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
			unsubscribeFonts();
			if (node === el) node = null;
			lastInputKey = '';
			boxWidth = 0;
			boxHeight = 0;
		};
	};

	$effect(() => {
		void text;
		void style;
		void className;
		if (!node) return;
		const { width, height } =
			boxWidth > 0 && boxHeight > 0 ? { width: boxWidth, height: boxHeight } : boxSize(node);
		apply(node, width, height);
	});
</script>

<span
	class="block min-w-0 overflow-hidden break-all whitespace-normal {className}"
	{style}
	{@attach truncateAttach}
></span>
