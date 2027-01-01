import { createSubscriber } from 'svelte/reactivity';
import type { FontSizeScale } from '@chronos/core';

export function applyFontSizeScale(scale: FontSizeScale) {
	if (typeof document === 'undefined') return;
	const value = String(scale);
	if (document.documentElement.style.getPropertyValue('--font-size-scale') !== value) {
		document.documentElement.style.setProperty('--font-size-scale', value);
	}
}

function readRootFontPixels(): number {
	return Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

function readBaseline(width: number): number {
	return width >= 1366 ? 17 : width >= 768 ? 16 : 15;
}

let cachedPixels: number | null = null;
let cachedBaseline: number | null = null;
let subscribed = false;

const subscribe = createSubscriber((update) => {
	subscribed = true;
	cachedPixels = readRootFontPixels();
	cachedBaseline = readBaseline(window.innerWidth);

	const check = () => {
		const nextPixels = readRootFontPixels();
		const nextBaseline = readBaseline(window.innerWidth);
		if (nextPixels !== cachedPixels || nextBaseline !== cachedBaseline) {
			cachedPixels = nextPixels;
			cachedBaseline = nextBaseline;
			update();
		}
	};

	const probe = document.createElement('span');
	probe.setAttribute('aria-hidden', 'true');
	probe.style.cssText =
		'position:fixed;visibility:hidden;pointer-events:none;width:1rem;height:1rem;inset:0;';
	document.body.append(probe);
	const resize = new ResizeObserver(check);
	resize.observe(probe);
	const mutation = new MutationObserver(check);
	mutation.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['style', 'class']
	});
	window.addEventListener('resize', check);
	return () => {
		subscribed = false;
		cachedPixels = null;
		cachedBaseline = null;
		resize.disconnect();
		mutation.disconnect();
		probe.remove();
		window.removeEventListener('resize', check);
	};
});

/** Includes browser default text size as well as the app's selected scale. */
export const rootFontMetrics = {
	get pixels() {
		if (typeof document === 'undefined') return 16;
		subscribe();
		return subscribed && cachedPixels !== null ? cachedPixels : readRootFontPixels();
	},
	get scale() {
		if (typeof window === 'undefined') return 1;
		subscribe();
		const pixels = subscribed && cachedPixels !== null ? cachedPixels : readRootFontPixels();
		const baseline =
			subscribed && cachedBaseline !== null ? cachedBaseline : readBaseline(window.innerWidth);
		return pixels / baseline;
	}
};
