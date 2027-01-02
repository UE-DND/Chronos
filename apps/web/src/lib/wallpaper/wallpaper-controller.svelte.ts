import { tick } from 'svelte';
import { ImageRepository, CUSTOM_WALLPAPER_KEY } from '#lib/storage/image-repository.ts';
import { resolveWallpaper } from './wallpaper-policy';
import type { WallpaperSource } from '@chronos/core';

export function createWallpaperController(images = new ImageRepository()) {
	let custom = $state.raw<Blob | null>(null);
	let uri = $state<string | null>(null);
	let source: WallpaperSource = 'theme';
	let theme: Blob | undefined;
	let current: Blob | null = null;
	let subscription: { unsubscribe(): void } | undefined;
	let errorHandler: ((error: unknown) => void) | undefined;
	let active = false;
	let generation = 0;

	function ensureCustomWatched() {
		if (!active || subscription || !errorHandler) return;
		const task = generation;
		subscription = images.watchCustom((blob) => {
			if (!active || task !== generation) return;
			custom = blob;
			refresh();
		}, errorHandler);
	}

	function refresh() {
		const image = resolveWallpaper(source, custom, theme);
		if (image === current) return;
		const previous = uri;
		current = image;
		uri = image ? URL.createObjectURL(image) : null;
		// Let every view switch to the new URI before releasing the previous one.
		if (previous) void tick().then(() => URL.revokeObjectURL(previous));
	}
	return {
		get state() {
			return { uri, hasCustom: custom !== null };
		},
		init(onError: (error: unknown) => void, options?: { deferCustomWatch?: boolean }) {
			if (active) return;
			active = true;
			generation++;
			errorHandler = onError;
			if (!options?.deferCustomWatch || source === 'custom') {
				ensureCustomWatched();
			}
		},
		ensureCustomWatched,
		select(nextSource: WallpaperSource, nextTheme?: Blob) {
			source = nextSource;
			theme = nextTheme;
			if (nextSource === 'custom') ensureCustomWatched();
			refresh();
		},
		async save(blob: Blob) {
			ensureCustomWatched();
			await images.put(CUSTOM_WALLPAPER_KEY, blob);
		},
		async clear() {
			ensureCustomWatched();
			await images.delete(CUSTOM_WALLPAPER_KEY);
		},
		destroy() {
			active = false;
			generation++;
			errorHandler = undefined;
			subscription?.unsubscribe();
			subscription = undefined;
			if (uri) URL.revokeObjectURL(uri);
			uri = null;
			current = null;
			custom = null;
		}
	};
}
