<script lang="ts">
	import TimetableWallpaperImage from '@chronos/ui-kit/timetable-preview/TimetableWallpaperImage.svelte';
	import { timetableWallpaperPreblurredClass } from '@chronos/ui-kit/timetable-preview/timetable-wallpaper-layer.ts';

	let {
		uri,
		revealed,
		blurred = false
	}: {
		uri: string;
		revealed: boolean;
		blurred?: boolean;
	} = $props();

	let container = $state<HTMLDivElement>();
	let width = $state(0);
	let height = $state(0);
	let preblurredUri = $state<string | null>(null);
	let startBake = $state.raw<(() => void) | undefined>();

	$effect(() => {
		const current = uri;
		const w = width;
		const h = height;
		const image = container?.querySelector('img');
		if (!w || !h || !image) return;
		const ac = new AbortController();
		let owned: string | null = null;
		let started = false;
		const run = () => {
			if (started || ac.signal.aborted || image.getAttribute('src') !== current) return;
			started = true;
			void import('#lib/wallpaper/wallpaper-theme.ts')
				.then(({ getPreblurredWallpaperUri }) => getPreblurredWallpaperUri(image, w, h, ac.signal))
				.then(
					(url) => {
						if (!url) return;
						if (ac.signal.aborted) URL.revokeObjectURL(url);
						else preblurredUri = owned = url;
					},
					(error) => {
						if (!ac.signal.aborted) console.warn('[wallpaper] Using CSS blur', error);
					}
				);
		};
		startBake = run;
		const timer = window.setTimeout(run, 1200);
		return () => {
			window.clearTimeout(timer);
			ac.abort();
			startBake = undefined;
			preblurredUri = null;
			if (owned) URL.revokeObjectURL(owned);
		};
	});
	$effect(() => {
		if (blurred) startBake?.();
	});

	function updateBlurHint(event: TransitionEvent) {
		const layer = event.target;
		if (event.propertyName === 'opacity' && layer instanceof HTMLImageElement) {
			layer.style.willChange = event.type === 'transitionrun' ? 'opacity' : '';
		}
	}

	const hasBakedBlur = $derived(Boolean(preblurredUri));
</script>

<div
	class="shell-wallpaper"
	bind:this={container}
	ontransitionrun={updateBlurHint}
	ontransitionend={updateBlurHint}
	ontransitioncancel={updateBlurHint}
	bind:clientWidth={width}
	bind:clientHeight={height}
	data-shell-wallpaper
	data-revealed={revealed ? 'true' : 'false'}
	style:opacity={revealed ? '1' : '0.001'}
	aria-hidden="true"
>
	<TimetableWallpaperImage {uri} />
	<TimetableWallpaperImage
		uri={preblurredUri ?? uri}
		overscan={!hasBakedBlur}
		fit={hasBakedBlur ? 'fill' : 'cover'}
		class="timetable-wallpaper-preblurred {timetableWallpaperPreblurredClass(
			blurred,
			hasBakedBlur
		)}"
	/>
</div>

<style>
	:global(:root.reduce-motion .shell-wallpaper .timetable-wallpaper-preblurred) {
		transition: none;
	}
</style>
