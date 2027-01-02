// Vite+ checks TypeScript imports without the content mapper. svelte-check uses the actual components.
declare module '*.svelte' {
	import type { Component } from 'svelte';
	const component: Component<Record<string, unknown>>;
	export default component;
}
