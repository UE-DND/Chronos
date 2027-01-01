import { createHorizontalGesture } from '@chronos/ui-kit/gesture/horizontal-gesture.ts';
import { haptic } from '#lib/haptic/haptic.ts';

const SCROLL_SURFACE_SELECTOR = '.native-overscroll-y, .secondary-scroll';
const MAX_PULL_PX = 56;
const MIN_HAPTIC_PULL_PX = 12;
const INDICATOR_HEIGHT_PX = 32;
const MAX_OPACITY = 0.36;
const HIDE_DELAY_MS = 180;

type SurfaceRect = Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>;

type ActivePull = {
	node: HTMLElement;
	rect: SurfaceRect;
	identifier: number;
	startX: number;
	startY: number;
	lastY: number;
	strength: number;
};

function findScrollSurface(target: EventTarget | null): HTMLElement | null {
	return target instanceof Element ? target.closest<HTMLElement>(SCROLL_SURFACE_SELECTOR) : null;
}

function detectScrollEdge(node: HTMLElement, pullDown: boolean): 'top' | 'bottom' | null {
	const maxScrollTop = Math.max(0, node.scrollHeight - node.clientHeight);
	if (pullDown && node.scrollTop <= 0.5) return 'top';
	if (!pullDown && node.scrollTop >= maxScrollTop - 0.5) return 'bottom';
	return null;
}

/** Shows a brief edge glow without moving or intercepting the scroll surface. */
export function installScrollBoundaryFeedback(doc: Document = document): () => void {
	const indicator = doc.createElement('div');
	indicator.className = 'scroll-boundary-feedback';
	indicator.setAttribute('aria-hidden', 'true');
	doc.body.append(indicator);

	let activePull: ActivePull | null = null;
	let wheelCache: { node: HTMLElement; rect: SurfaceRect; expiresAt: number } | null = null;
	let appliedWidth = -1;
	let appliedTransform = '';
	const axis = createHorizontalGesture();
	let hideTimer: ReturnType<typeof setTimeout> | undefined;

	const clearHideTimer = () => {
		if (hideTimer !== undefined) {
			clearTimeout(hideTimer);
			hideTimer = undefined;
		}
	};

	function hideIndicator() {
		indicator.style.opacity = '0';
		clearHideTimer();
		hideTimer = setTimeout(() => {
			indicator.removeAttribute('data-edge');
			hideTimer = undefined;
		}, HIDE_DELAY_MS);
	}

	function hide() {
		activePull = null;
		hideIndicator();
	}

	function show(rect: SurfaceRect, edge: 'top' | 'bottom', strength: number) {
		if (indicator.dataset.edge !== edge) indicator.dataset.edge = edge;
		const top = edge === 'top' ? rect.top : rect.bottom - INDICATOR_HEIGHT_PX;
		const transform = `translate3d(${rect.left}px, ${top}px, 0)`;
		if (transform !== appliedTransform) {
			indicator.style.transform = transform;
			appliedTransform = transform;
		}
		if (rect.width !== appliedWidth) {
			indicator.style.width = `${rect.width}px`;
			appliedWidth = rect.width;
		}
		indicator.style.opacity = String(Math.min(1, strength / MAX_PULL_PX) * MAX_OPACITY);
		clearHideTimer();
	}

	function onTouchStart(event: TouchEvent) {
		const node = event.touches.length === 1 ? findScrollSurface(event.target) : null;
		if (!node) return hide();
		clearHideTimer();
		axis.reset();
		const touch = event.touches[0];
		activePull = {
			node,
			rect: node.getBoundingClientRect(),
			identifier: touch.identifier,
			startX: touch.clientX,
			startY: touch.clientY,
			lastY: touch.clientY,
			strength: 0
		};
	}

	function onTouchMove(event: TouchEvent) {
		if (!activePull) return;
		const touch =
			!event.defaultPrevented && event.touches.length === 1
				? Array.from(event.touches).find((c) => c.identifier === activePull?.identifier)
				: undefined;
		if (!touch) return hide();

		const deltaY = touch.clientY - activePull.lastY;
		activePull.lastY = touch.clientY;
		if (
			axis.update(touch.clientX - activePull.startX, touch.clientY - activePull.startY) !==
				'vertical' ||
			Math.abs(deltaY) < 1
		)
			return;

		const edge = detectScrollEdge(activePull.node, deltaY > 0);
		if (!edge) {
			activePull.strength = 0;
			hideIndicator();
			return;
		}
		activePull.strength = Math.min(MAX_PULL_PX, activePull.strength + Math.abs(deltaY));
		show(activePull.rect, edge, activePull.strength);
	}

	function onTouchEnd(event: TouchEvent) {
		if (!activePull) return;
		const ended = Array.from(event.changedTouches).some(
			(touch) => touch.identifier === activePull?.identifier
		);
		if (ended || event.touches.length === 0) {
			if (activePull.strength >= MIN_HAPTIC_PULL_PX) haptic.light();
			hide();
		}
	}

	function onWheel(event: WheelEvent) {
		const node = findScrollSurface(event.target);
		if (!node || Math.abs(event.deltaY) < 1 || Math.abs(event.deltaX) >= Math.abs(event.deltaY))
			return;
		const edge = detectScrollEdge(node, event.deltaY < 0);
		if (!edge) return;
		const now = Date.now();
		if (!wheelCache || wheelCache.node !== node || now >= wheelCache.expiresAt) {
			wheelCache = { node, rect: node.getBoundingClientRect(), expiresAt: now + 400 };
		}
		show(wheelCache.rect, edge, Math.min(MAX_PULL_PX, Math.abs(event.deltaY)));
		clearHideTimer();
		hideTimer = setTimeout(hideIndicator, 220);
	}

	doc.addEventListener('touchstart', onTouchStart, { passive: true, capture: true });
	// Observe after the target has had a chance to claim paging or dragging.
	doc.addEventListener('touchmove', onTouchMove, { passive: true });
	doc.addEventListener('touchend', onTouchEnd, { passive: true, capture: true });
	doc.addEventListener('touchcancel', hide, { passive: true, capture: true });
	doc.addEventListener('wheel', onWheel, { passive: true, capture: true });

	return () => {
		doc.removeEventListener('touchstart', onTouchStart, true);
		doc.removeEventListener('touchmove', onTouchMove);
		doc.removeEventListener('touchend', onTouchEnd, true);
		doc.removeEventListener('touchcancel', hide, true);
		doc.removeEventListener('wheel', onWheel, true);
		clearHideTimer();
		indicator.remove();
	};
}
