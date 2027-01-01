export interface RouteMotionElements {
	secondaryRoot?: HTMLElement | null;
	shellRoot?: HTMLElement | null;
}

export function isReducedMotionActive(): boolean {
	if (typeof window === 'undefined') return true;
	if (document.documentElement.classList.contains('reduce-motion')) return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createRouteMotionController(
	resolveElements: () => RouteMotionElements = () => {
		if (typeof document === 'undefined') return {};
		return {
			secondaryRoot: document.querySelector<HTMLElement>('.secondary-root'),
			shellRoot: document.querySelector<HTMLElement>('.shell-root')
		};
	}
) {
	let activeGeneration = 0;
	let activeAnimations: Animation[] = [];
	const previousHints = new Map<HTMLElement, string>();
	let pendingCleanup: (() => void) | null = null;

	function cancelMotion(): void {
		++activeGeneration;
		if (pendingCleanup) {
			const cleanup = pendingCleanup;
			pendingCleanup = null;
			cleanup();
		}
		for (const animation of activeAnimations) animation.cancel();
		activeAnimations = [];
		releaseHints();
	}

	function releaseHints() {
		for (const [root, hint] of previousHints) root.style.willChange = hint;
		previousHints.clear();
	}

	async function animate(
		direction: 'forward' | 'back',
		onStart?: () => void,
		animateShell = true,
		options?: { durationMs?: number }
	): Promise<boolean> {
		cancelMotion();
		const generation = activeGeneration;
		const { secondaryRoot, shellRoot } = resolveElements();
		if (isReducedMotionActive() || !secondaryRoot) {
			onStart?.();
			return true;
		}
		for (const root of [secondaryRoot, ...(animateShell && shellRoot ? [shellRoot] : [])]) {
			previousHints.set(root, root.style.willChange);
			root.style.willChange = 'transform, opacity';
		}

		const forward = direction === 'forward';
		if (typeof requestAnimationFrame === 'function') {
			if (forward) {
				secondaryRoot.inert = true;
				secondaryRoot.style.transform = 'translateX(100%)';
				secondaryRoot.style.opacity = '0.95';
			}

			const prepared = await new Promise<boolean>((resolve) => {
				const timeoutId = setTimeout(() => {
					cleanup();
					resolve(generation === activeGeneration);
				}, 100);

				const frame = requestAnimationFrame(() => {
					cleanup();
					resolve(generation === activeGeneration);
				});

				const cleanup = () => {
					clearTimeout(timeoutId);
					if (typeof cancelAnimationFrame === 'function') {
						cancelAnimationFrame(frame);
					}
					if (pendingCleanup === cancelPreparation) {
						pendingCleanup = null;
					}
				};

				const cancelPreparation = () => {
					cleanup();
					if (forward) {
						secondaryRoot.inert = false;
						secondaryRoot.style.opacity = '';
						secondaryRoot.style.transform = '';
					}
					resolve(false);
				};

				pendingCleanup = cancelPreparation;
			});

			if (!prepared || generation !== activeGeneration) return false;

			if (forward) {
				secondaryRoot.inert = false;
				secondaryRoot.style.opacity = '';
				secondaryRoot.style.transform = '';
			}
		}

		const duration = options?.durationMs ?? (forward ? 260 : 220);
		const secondaryFrames = forward
			? [
					{ transform: 'translateX(100%)', opacity: 0.95 },
					{ transform: 'translateX(0)', opacity: 1 }
				]
			: [
					{ transform: 'translateX(0)', opacity: 1 },
					{ transform: 'translateX(100%)', opacity: 0.95 }
				];
		try {
			activeAnimations.push(
				secondaryRoot.animate(secondaryFrames, {
					duration,
					easing: forward ? 'cubic-bezier(0.05, 0.7, 0.1, 1)' : 'cubic-bezier(0.3, 0, 0.8, 0.15)',
					fill: 'both'
				})
			);
			if (animateShell && shellRoot) {
				const shellFrames = [
					{ transform: 'translateX(0)', opacity: 1 },
					{ transform: 'translateX(-25%)', opacity: 0.55 }
				];
				activeAnimations.push(
					shellRoot.animate(forward ? shellFrames : shellFrames.toReversed(), {
						duration,
						easing: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
						fill: 'both'
					})
				);
			}

			// Register rejection handlers before onStart can trigger cancellation.
			const finished = Promise.all(activeAnimations.map((animation) => animation.finished)).then(
				() => generation === activeGeneration,
				() => false
			);
			onStart?.();
			// Keep the final frame until the router commits and releases the motion.
			return finished.finally(() => {
				if (generation === activeGeneration) releaseHints();
			});
		} catch {
			// A later element may fail after earlier animations have already started.
			for (const animation of activeAnimations) void animation.finished.catch(() => {});
			cancelMotion();
			return false;
		}
	}

	return {
		animateBackExit: (
			onStart?: () => void,
			animateShell = true,
			options?: { durationMs?: number }
		) => animate('back', onStart, animateShell, options),
		animateForwardEnter: (
			onStart?: () => void,
			animateShell = true,
			options?: { durationMs?: number }
		) => animate('forward', onStart, animateShell, options),
		cancelMotion
	};
}

export type RouteMotionController = ReturnType<typeof createRouteMotionController>;
