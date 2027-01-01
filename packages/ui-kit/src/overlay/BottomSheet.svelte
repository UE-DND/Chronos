<script lang="ts">
	import { getContext, setContext, onDestroy, untrack } from 'svelte';
	import { Dialog } from 'bits-ui';
	import { createSinglePointerSession } from '../gesture/single-pointer-session.svelte';
	import type { Snippet } from 'svelte';
	import { isReducedMotionActive } from '../motion/motion';
	import { overlayOpacityFromDrag } from './bottom-sheet-drag';
	import { createBottomSheetMotion } from './bottom-sheet-motion.svelte';
	import {
		createHistoryOverlaySync,
		OVERLAY_LIFECYCLE_CONTEXT,
		type HistoryOverlaySync,
		type OverlayHistoryPort
	} from './history-overlay';

	let {
		open = $bindable(false),
		title = '',
		description = '',
		showHandle = true,
		dragDismissAria = 'Drag down to close',
		manageHistory = true,
		overlayId = 'bottom-sheet',
		historyPort,
		actions,
		children,
		footer,
		onOpenChange,
		onOpenChangeComplete
	}: {
		open?: boolean;
		title?: string;
		description?: string;
		showHandle?: boolean;
		dragDismissAria?: string;
		manageHistory?: boolean;
		overlayId?: string;
		historyPort?: OverlayHistoryPort;
		actions?: Snippet;
		children?: Snippet;
		footer?: Snippet;
		onOpenChange?: (open: boolean) => void;
		onOpenChangeComplete?: (open: boolean) => void;
	} = $props();

	let titleRef = $state<HTMLElement | null>(null);
	let contentRef = $state<HTMLElement | null>(null);
	let overlayRef = $state<HTMLElement | null>(null);
	let dragHandleRef = $state<HTMLElement | null>(null);
	let sheetHeight = $state(0);
	let frozenTransform: string | null = null;
	let frozenOpacity: string | null = null;

	function animateSheet(from: number, target: number, complete: () => void) {
		const content = contentRef;
		const overlay = overlayRef;
		if (!content) {
			complete();
			return () => {};
		}
		const transform = `translate3d(0, ${target}px, 0)`;
		const opacity = `${overlayOpacityFromDrag(target, sheetHeight)}`;
		const timing = {
			duration: 240,
			easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
			fill: 'both' as const
		};
		const contentAnimation = content.animate(
			[{ transform: frozenTransform ?? `translate3d(0, ${from}px, 0)` }, { transform }],
			timing
		);
		const overlayAnimation = overlay?.animate(
			[{ opacity: frozenOpacity ?? `${overlayOpacityFromDrag(from, sheetHeight)}` }, { opacity }],
			timing
		);
		frozenTransform = null;
		frozenOpacity = null;
		contentAnimation.onfinish = () => {
			content.style.transform = transform;
			if (overlay) overlay.style.opacity = opacity;
			contentAnimation.cancel();
			overlayAnimation?.cancel();
			complete();
		};
		return () => {
			// Programmatic reopening can still replace a pending close without a jump.
			frozenTransform = getComputedStyle(content).transform;
			frozenOpacity = overlay ? getComputedStyle(overlay).opacity : null;
			content.style.transform = frozenTransform;
			if (overlay && frozenOpacity) overlay.style.opacity = frozenOpacity;
			contentAnimation.onfinish = null;
			contentAnimation.cancel();
			overlayAnimation?.cancel();
		};
	}

	const pointer = createSinglePointerSession();
	const motion = createBottomSheetMotion({
		height: () => {
			sheetHeight = contentRef?.getBoundingClientRect().height ?? 0;
			return sheetHeight;
		},
		reduced: isReducedMotionActive,
		animate: animateSheet,
		onClosed: () => {
			pointer.end();
			open = false;
			onOpenChange?.(false);
		},
		onComplete: (next) => onOpenChangeComplete?.(next)
	});
	const sheetOpen = $derived(motion.state.present);
	const isDragging = $derived(motion.state.phase === 'dragging');
	const isAnimatingOrDragging = $derived(
		motion.state.phase === 'entering' ||
			motion.state.phase === 'dragging' ||
			motion.state.phase === 'returning' ||
			motion.state.phase === 'closing'
	);
	const contentTransformStyle = $derived(
		isAnimatingOrDragging
			? `transform: translate3d(0, ${motion.state.offset}px, 0); will-change: transform`
			: `transform: translate3d(0, ${motion.state.offset}px, 0)`
	);
	const overlayStyle = $derived(
		isAnimatingOrDragging
			? `opacity: ${overlayOpacityFromDrag(motion.state.offset, sheetHeight)}; will-change: opacity`
			: `opacity: ${overlayOpacityFromDrag(motion.state.offset, sheetHeight)}`
	);

	let pendingDragY: number | null = null;
	let dragRafId = 0;

	function flushDragMove() {
		dragRafId = 0;
		const y = pendingDragY;
		pendingDragY = null;
		if (y === null) return;
		const offset = motion.move(y);
		if (offset === undefined) return;
		if (contentRef) contentRef.style.transform = `translate3d(0, ${offset}px, 0)`;
		if (overlayRef) overlayRef.style.opacity = String(overlayOpacityFromDrag(offset, sheetHeight));
	}

	function cancelPendingDragFrame() {
		if (dragRafId) {
			cancelAnimationFrame(dragRafId);
			dragRafId = 0;
		}
		pendingDragY = null;
	}

	function onHandlePointerDown(event: PointerEvent) {
		if (motion.state.phase !== 'open' || !pointer.start(event, dragHandleRef)) return;
		cancelPendingDragFrame();
		motion.start(event.clientY);
	}
	function onWindowPointerMove(event: PointerEvent) {
		if (!pointer.owns(event)) return;
		pendingDragY = event.clientY;
		if (!dragRafId) {
			dragRafId = requestAnimationFrame(flushDragMove);
		}
	}
	function onWindowPointerEnd(event: PointerEvent, canceled = false) {
		if (!pointer.owns(event)) return;
		cancelPendingDragFrame();
		pointer.end();
		motion.release(event.clientY, canceled);
		// A reduced-motion snap back can finish synchronously without a phase change in the DOM.
		if (motion.state.phase === 'open') {
			if (contentRef) contentRef.style.transform = 'translate3d(0, 0px, 0)';
			if (overlayRef) overlayRef.style.opacity = String(overlayOpacityFromDrag(0, sheetHeight));
		}
	}
	const dismissOnEvent = (event: Event) => {
		event.preventDefault();
		handleDialogOpenChange(false);
	};

	function handleOpenAutoFocus(event: Event) {
		event.preventDefault();
		requestAnimationFrame(() => {
			const content = contentRef;
			if (!sheetOpen || !content || content.contains(content.ownerDocument.activeElement)) return;
			(titleRef ?? content).focus();
		});
	}

	const historySync = createHistoryOverlaySync({
		get overlayId() {
			return overlayId;
		},
		get port() {
			return manageHistory ? historyPort : undefined;
		},
		parent: getContext<HistoryOverlaySync | undefined>(OVERLAY_LIFECYCLE_CONTEXT),
		setOpen: (next) => {
			open = next;
		}
	});
	setContext(OVERLAY_LIFECYCLE_CONTEXT, historySync);
	$effect(() => historySync.syncOpenState(sheetOpen));
	onDestroy(() => {
		cancelPendingDragFrame();
		pointer.end();
		motion.destroy();
		historySync.dispose();
	});

	function handleDialogOpenChange(next: boolean) {
		if (next) {
			open = true;
			onOpenChange?.(true);
		} else motion.setOpen(false);
	}
	$effect(() => {
		const next = open;
		untrack(() => motion.setOpen(next));
	});
	$effect(() => {
		if (contentRef) untrack(() => motion.mount());
	});
</script>

<svelte:window
	onpointermove={showHandle ? onWindowPointerMove : undefined}
	onpointerup={showHandle ? (e) => onWindowPointerEnd(e) : undefined}
	onpointercancel={showHandle ? (e) => onWindowPointerEnd(e, true) : undefined}
/>

<Dialog.Root bind:open={() => sheetOpen, handleDialogOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay
			bind:ref={overlayRef}
			class="bottom-sheet-overlay fixed inset-0 z-[var(--z-overlay)] bg-black/50"
			aria-hidden="true"
			style={overlayStyle}
			onclick={() => handleDialogOpenChange(false)}
		/>
		<Dialog.Content
			bind:ref={contentRef}
			class="ui-overlay-surface bottom-sheet-content rounded-t-sheet fixed inset-x-0 z-[var(--z-overlay)] flex min-h-0 flex-col overflow-hidden text-on-surface shadow-overlay outline-none"
			style={contentTransformStyle}
			data-dragging={isDragging ? '' : undefined}
			data-snapping-back={motion.state.phase === 'returning' ? '' : undefined}
			data-closing={motion.state.phase === 'closing' ? '' : undefined}
			restoreScrollDelay={0}
			onOpenAutoFocus={handleOpenAutoFocus}
			onInteractOutside={dismissOnEvent}
			onEscapeKeydown={dismissOnEvent}
		>
			<!-- Keep the dialog and its body lock mounted until animation completion. -->
			{#snippet child({ props })}
				<div {...props}>
					{#if showHandle}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							bind:this={dragHandleRef}
							class="relative flex shrink-0 touch-none justify-center py-3 before:absolute before:inset-x-0 before:-top-4 before:-bottom-4 before:content-['']"
							aria-label={dragDismissAria}
							onpointerdown={onHandlePointerDown}
							onlostpointercapture={(e) => onWindowPointerEnd(e, true)}
						>
							<div class="h-1 w-10 rounded-full bg-on-surface-variant/40"></div>
						</div>
					{/if}

					{#if title || actions}
						<div
							class={[
								'flex shrink-0 items-center gap-3',
								showHandle ? 'px-4 pb-3' : 'px-6 pt-6 pb-2'
							]}
						>
							{#if title}
								<Dialog.Title
									bind:ref={titleRef}
									tabindex={-1}
									class={[
										'ui-heading-text text-title-large min-w-0 flex-1 font-medium text-on-surface outline-none',
										showHandle ? 'truncate' : 'text-center'
									]}
								>
									{title}
								</Dialog.Title>
							{/if}
							{#if actions}
								<div class="shrink-0">
									{@render actions()}
								</div>
							{/if}
						</div>
					{/if}

					{#if description || children}
						<div
							class={[
								showHandle
									? [
											'app-scroll-y content-scroll min-h-0 flex-1 overflow-y-auto',
											!footer &&
												'pb-[calc(1rem+var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))]'
										]
									: [
											'shrink-0 px-6',
											footer
												? 'pb-5'
												: 'pb-[calc(1.25rem+var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))]'
										]
							]}
						>
							{#if description}
								<Dialog.Description
									class={[
										'text-body-medium text-supporting leading-relaxed text-on-surface-variant',
										!showHandle && 'text-center'
									]}
								>
									{description}
								</Dialog.Description>
							{/if}
							{#if children}
								{@render children()}
							{/if}
						</div>
					{/if}

					{#if footer}
						<div
							class={[
								'flex shrink-0 items-center gap-2',
								showHandle
									? 'mt-2 justify-end ps-4 pe-[calc(1rem+var(--tabbar-inline-safe,0px))] pb-[calc(var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))+0.75rem)]'
									: 'w-full justify-stretch gap-3 border-t border-outline-variant/40 ps-6 pe-[calc(1.5rem+var(--tabbar-inline-safe,0px))] pt-4 pb-[calc(var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))+0.75rem)] [&>button]:flex-1'
							]}
						>
							{@render footer()}
						</div>
					{/if}
				</div>
			{/snippet}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.bottom-sheet-content[data-dialog-content]) {
		bottom: var(--app-viewport-bottom, 0px);
		max-height: calc(var(--app-viewport-height, 100dvh) * 0.85);
	}

	@media (orientation: landscape) and (max-height: 500px) {
		:global(.bottom-sheet-content[data-dialog-content]) {
			inset-inline-end: var(--shell-tab-bar-inline-size, 0px);
			max-width: min(32rem, calc(100vw - var(--shell-tab-bar-inline-size, 0px)));
			max-height: calc(
				var(--app-viewport-height, 100dvh) -
					var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) - 0.5rem
			);
			margin-inline: auto;
		}
	}

	:global(.bottom-sheet-content[data-dialog-content]),
	:global(.bottom-sheet-overlay[data-dialog-overlay]) {
		transition: none;
	}
</style>
