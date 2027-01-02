import { prepareMiddleTruncation, truncateMiddleByFit } from './middle-truncate';
import {
	getMiddleTruncateResult,
	setMiddleTruncateResult,
	subscribeMiddleTruncateFontChanges
} from './middle-truncate-result-cache';
import {
	clearCanvasTextFitCache,
	estimateTitleFit,
	fitsFullTitle,
	readTextFitStyleSnapshot,
	type TextFitStyleSnapshot
} from './canvas-text-fit';
import { observeResize, readResizeEntryBox } from './shared-resize-observer';

export interface MiddleTruncateInput {
	text: string;
	className: string;
	style: string;
}

interface TruncateRecord {
	el: HTMLElement;
	input: MiddleTruncateInput;
	width: number;
	height: number;
	hasMeasuredBox: boolean;
	lastInputKey: string;
	disposed: boolean;
}

interface DomVerifyItem {
	record: TruncateRecord;
	snapshot: TextFitStyleSnapshot;
	cacheKey: string;
	content: string;
	fullMeasured: boolean;
}

const activeRecords = new Set<TruncateRecord>();
const pendingRecords = new Set<TruncateRecord>();
let flushScheduled = false;
let unsubscribeFonts: (() => void) | null = null;

function onFontsChanged(): void {
	clearCanvasTextFitCache();
	for (const record of activeRecords) {
		record.lastInputKey = '';
		if (record.hasMeasuredBox) {
			pendingRecords.add(record);
		}
	}
	scheduleFlush();
}

function ensureFontSubscription(): void {
	if (unsubscribeFonts || typeof document === 'undefined' || !document.fonts) return;
	unsubscribeFonts = subscribeMiddleTruncateFontChanges(onFontsChanged);
}

function maybeReleaseFontSubscription(): void {
	if (activeRecords.size === 0 && unsubscribeFonts) {
		unsubscribeFonts();
		unsubscribeFonts = null;
		clearCanvasTextFitCache();
	}
}

function applyDisplay(el: HTMLElement, content: string, display: string): void {
	if (el.textContent !== display) el.textContent = display;
	if (display !== content) {
		if (el.title !== content) el.title = content;
	} else if (el.hasAttribute('title')) {
		el.removeAttribute('title');
	}
}

// Measure candidate lines in the real typography of each element. Stage the
// entire batch before reading layout. Cap speculative nodes for long input.
function resolveDomBatch(items: DomVerifyItem[]): void {
	const measurements = new Map<string, () => string>();
	for (const { record, content, cacheKey, snapshot, fullMeasured } of items) {
		if (measurements.has(cacheKey)) continue;
		const root = document.createElement('span');
		root.style.cssText = `position:absolute;inset:0 auto auto 0;visibility:hidden;pointer-events:none;contain:strict;width:${record.width}px;height:${record.height}px`;
		root.setAttribute('aria-hidden', 'true');
		const candidates = new Map<string, HTMLElement>();
		const plan = prepareMiddleTruncation(content);
		const add = (text: string) => {
			if (candidates.has(text)) return;
			const span = document.createElement('span');
			span.style.cssText = 'display:block;height:100%;overflow:hidden';
			span.textContent = text;
			root.append(span);
			candidates.set(text, span);
		};
		if (!fullMeasured) add(content);
		add('…');
		if (snapshot.canUseCanvas) {
			// Stage the Canvas-predicted binary search path plus a tight bracket around its cut
			// instead of staging up to 24 speculative spans per capsule.
			const estRetained = plan.findRetained((candidate) => {
				if (candidate === content) return false;
				add(candidate);
				return (
					candidate === '…' || estimateTitleFit(candidate, record.width, record.height, snapshot)
				);
			});
			const bracketStart = Math.max(0, estRetained - 2);
			const bracketEnd = Math.min(plan.length - 1, estRetained + 2);
			for (let n = bracketStart; n <= bracketEnd; n++) {
				add(plan.candidate(n));
			}
		} else {
			const limit = Math.min(24, plan.length);
			for (let n = 0; n < limit; n++) add(plan.candidate(n));
		}
		record.el.replaceChildren(root);
		const fallback = candidates.get('…')!;
		const fits = (candidate: string) => {
			if (fullMeasured && candidate === content) return false;
			const probe = candidates.get(candidate) ?? fallback;
			if (probe.textContent !== candidate) probe.textContent = candidate;
			return probe.scrollHeight <= probe.clientHeight + 0.5;
		};
		measurements.set(cacheKey, () => truncateMiddleByFit(content, fits, '…', plan));
	}
	const results = new Map<string, string>();
	for (const [cacheKey, measure] of measurements) {
		const display = measure();
		results.set(cacheKey, display);
		setMiddleTruncateResult(cacheKey, display);
	}
	for (const { record, content, cacheKey } of items) {
		if (record.el.firstElementChild) record.el.replaceChildren();
		applyDisplay(record.el, content, results.get(cacheKey)!);
	}
}

function flushPending(): void {
	flushScheduled = false;
	if (pendingRecords.size === 0) return;

	const batch = [...pendingRecords];
	pendingRecords.clear();

	const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1;
	const gridStyleCache = new WeakMap<Element, Map<string, TextFitStyleSnapshot>>();
	const writes: Array<{ el: HTMLElement; content: string; display: string }> = [];
	const domVerify: DomVerifyItem[] = [];

	// Phase 1 (Read) + Phase 2 (Pure JS / Canvas compute) before any DOM writes occur.
	for (const record of batch) {
		if (record.disposed || !record.el.isConnected) continue;
		const { text: content, className, style } = record.input;
		const { width, height } = record;
		const inputKey = `${content}\0${style}\0${className}\0${width}\0${height}\0${dpr}`;
		if (inputKey === record.lastInputKey) continue;
		record.lastInputKey = inputKey;

		if (width <= 0 || height <= 0) {
			writes.push({ el: record.el, content, display: content });
			continue;
		}

		// Capsules inside the same timetable grid with identical className + style share typography.
		const gridContainer = record.el.closest('.timetable-grid-body');
		let snapshot: TextFitStyleSnapshot | undefined;
		if (gridContainer) {
			let byStyle = gridStyleCache.get(gridContainer);
			const styleKey = `${className}\0${style}`;
			snapshot = byStyle?.get(styleKey);
			if (!snapshot) {
				snapshot = readTextFitStyleSnapshot(getComputedStyle(record.el));
				if (!byStyle) {
					byStyle = new Map();
					gridStyleCache.set(gridContainer, byStyle);
				}
				byStyle.set(styleKey, snapshot);
			}
		} else {
			snapshot = readTextFitStyleSnapshot(getComputedStyle(record.el));
		}

		const cacheKey = `${content}\0${width}\0${height}\0${dpr}\0${snapshot.fontKey}`;
		const cached = getMiddleTruncateResult(cacheKey);
		if (cached !== undefined) {
			writes.push({ el: record.el, content, display: cached });
			continue;
		}

		// ResizeObserver has already laid out the original title. Read it before
		// any writes so even complex text that fits needs no speculative nodes.
		const laidOutHeight = record.el.textContent === content ? record.el.clientHeight : 0;
		const fullMeasured = laidOutHeight > 0;
		const fullFits = fullMeasured
			? record.el.scrollHeight <= laidOutHeight
			: fitsFullTitle(content, width, height, snapshot);
		if (fullFits) {
			setMiddleTruncateResult(cacheKey, content);
			writes.push({ el: record.el, content, display: content });
			continue;
		}

		domVerify.push({ record, cacheKey, content, snapshot, fullMeasured });
	}

	// Phase 3 (Write): commit all cached & canvas-confident results with zero reflow.
	for (const { el, content, display } of writes) {
		applyDisplay(el, content, display);
	}

	// Phase 4 (Optional lockstep DOM verification): only runs for borderline or non-Canvas environments.
	if (domVerify.length > 0) {
		resolveDomBatch(domVerify);
	}
}

function scheduleFlush(): void {
	if (flushScheduled || pendingRecords.size === 0) return;
	flushScheduled = true;
	queueMicrotask(flushPending);
}

interface MiddleTruncateHandle {
	update(input: MiddleTruncateInput): void;
	dispose(): void;
}

export function attachMiddleTruncate(
	el: HTMLElement,
	initialInput: MiddleTruncateInput
): MiddleTruncateHandle {
	ensureFontSubscription();
	const record: TruncateRecord = {
		el,
		input: initialInput,
		width: 0,
		height: 0,
		hasMeasuredBox: false,
		lastInputKey: '',
		disposed: false
	};
	activeRecords.add(record);

	applyDisplay(el, initialInput.text, initialInput.text);
	if (typeof ResizeObserver === 'undefined') {
		return {
			update(nextInput: MiddleTruncateInput) {
				if (!record.disposed) applyDisplay(el, nextInput.text, nextInput.text);
			},
			dispose() {
				record.disposed = true;
				activeRecords.delete(record);
				maybeReleaseFontSubscription();
			}
		};
	}

	const unobserve = observeResize(el, (entry) => {
		if (record.disposed) return;
		const { width, height } = readResizeEntryBox(entry);
		record.width = width;
		record.height = height;
		record.hasMeasuredBox = true;
		pendingRecords.add(record);
		scheduleFlush();
	});

	return {
		update(nextInput: MiddleTruncateInput) {
			if (record.disposed) return;
			record.input = nextInput;
			if (record.hasMeasuredBox) {
				pendingRecords.add(record);
				scheduleFlush();
			}
		},
		dispose() {
			record.disposed = true;
			pendingRecords.delete(record);
			activeRecords.delete(record);
			unobserve();
			maybeReleaseFontSubscription();
		}
	};
}
