const MARGIN_PX = 2;
const MAX_FONT_CACHES = 16;
const MAX_CHARS_PER_FONT = 2048;

export interface TextFitStyleSnapshot {
	fontKey: string;
	canvasFont: string;
	lineHeightPx: number;
	letterSpacingPx: number;
	canUseCanvas: boolean;
}

let measureCtx: CanvasRenderingContext2D | null | undefined;
const charWidthCaches = new Map<string, Map<string, number>>();

function getMeasureContext(): CanvasRenderingContext2D | null {
	if (measureCtx !== undefined) return measureCtx;
	if (typeof document === 'undefined') {
		measureCtx = null;
		return null;
	}
	try {
		const canvas = document.createElement('canvas');
		measureCtx = canvas.getContext('2d');
	} catch {
		measureCtx = null;
	}
	return measureCtx;
}

export function clearCanvasTextFitCache(): void {
	charWidthCaches.clear();
}

function getCharCache(canvasFont: string): Map<string, number> {
	let cache = charWidthCaches.get(canvasFont);
	if (cache) return cache;
	if (charWidthCaches.size >= MAX_FONT_CACHES) {
		charWidthCaches.delete(charWidthCaches.keys().next().value!);
	}
	cache = new Map<string, number>();
	charWidthCaches.set(canvasFont, cache);
	return cache;
}

function parsePx(value: string): number {
	if (!value || value === 'normal' || value === 'none') return Number.NaN;
	const parsed = Number.parseFloat(value);
	return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function readTextFitStyleSnapshot(computed: CSSStyleDeclaration): TextFitStyleSnapshot {
	const fontStyle = computed.fontStyle || 'normal';
	const fontWeight = computed.fontWeight || '400';
	const fontSize = computed.fontSize || '14px';
	const fontFamily = computed.fontFamily || 'sans-serif';
	const lineHeight = computed.lineHeight || 'normal';
	const letterSpacing = computed.letterSpacing || 'normal';
	const wordBreak = computed.wordBreak || 'normal';
	const whiteSpace = computed.whiteSpace || 'normal';
	const textTransform = computed.textTransform || 'none';
	const writingMode = computed.writingMode || 'horizontal-tb';
	const textIndent = computed.textIndent || '0px';

	const lineHeightPx = parsePx(lineHeight);
	const letterSpacingPx = letterSpacing === 'normal' ? 0 : parsePx(letterSpacing);
	const canvasFont = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;

	const canUseCanvas =
		Number.isFinite(lineHeightPx) &&
		lineHeightPx > 0 &&
		letterSpacingPx === 0 &&
		(!computed.fontStretch ||
			computed.fontStretch === 'normal' ||
			computed.fontStretch === '100%') &&
		(!computed.fontVariantCaps || computed.fontVariantCaps === 'normal') &&
		(!computed.fontFeatureSettings || computed.fontFeatureSettings === 'normal') &&
		(!computed.fontVariationSettings || computed.fontVariationSettings === 'normal') &&
		wordBreak === 'break-all' &&
		whiteSpace === 'normal' &&
		textTransform === 'none' &&
		writingMode === 'horizontal-tb' &&
		(textIndent === '0px' || textIndent === '0');

	const fontKey = `${canvasFont}|${lineHeight}|${letterSpacing}|${wordBreak}|${whiteSpace}|${textTransform}|${writingMode}|${textIndent}|${computed.fontFeatureSettings}|${computed.fontVariationSettings}|${computed.wordSpacing}|${computed.fontStretch}|${computed.fontVariantCaps}`;

	return {
		fontKey,
		canvasFont,
		lineHeightPx,
		letterSpacingPx: Number.isFinite(letterSpacingPx) ? letterSpacingPx : 0,
		canUseCanvas
	};
}

function measureCharWidth(
	ctx: CanvasRenderingContext2D,
	cache: Map<string, number>,
	ch: string
): number {
	const cached = cache.get(ch);
	if (cached !== undefined) return cached;
	const width = ctx.measureText(ch).width;
	if (cache.size >= MAX_CHARS_PER_FONT) {
		cache.delete(cache.keys().next().value!);
	}
	cache.set(ch, width);
	return width;
}

/** Counts wrapped lines for `white-space: normal; word-break: break-all` using cached glyph widths. */
export function countBreakAllLines(
	text: string,
	maxWidth: number,
	letterSpacingPx: number,
	measureChar: (ch: string) => number
): number {
	if (maxWidth <= 0) return Number.POSITIVE_INFINITY;
	const normalized = text.replace(/\s+/g, ' ').trim();
	if (normalized.length === 0) return 0;

	let lines = 1;
	let lineWidth = 0;
	let charsOnLine = 0;
	let pendingSpaceWidth = 0;

	for (const ch of normalized) {
		if (ch === ' ') {
			if (charsOnLine > 0) {
				pendingSpaceWidth = measureChar(' ') + letterSpacingPx;
			}
			continue;
		}
		const charWidth = measureChar(ch);
		const spacingBefore = charsOnLine > 0 ? letterSpacingPx : 0;
		const nextWidth = lineWidth + pendingSpaceWidth + spacingBefore + charWidth;
		if (charsOnLine > 0 && nextWidth > maxWidth) {
			lines += 1;
			lineWidth = charWidth;
			charsOnLine = 1;
			pendingSpaceWidth = 0;
		} else {
			lineWidth = nextWidth;
			charsOnLine += 1;
			pendingSpaceWidth = 0;
		}
	}
	return lines;
}

const PURE_HAN_RE = /^\p{Unified_Ideograph}+$/u;
const HAN_OR_ALNUM_SPACE_RE = /^[\p{Unified_Ideograph}A-Za-z0-9 ]+$/u;
const SIMPLE_BMP_TEXT_RE = /^[\p{Unified_Ideograph}\x20-\x7E\u3000-\u303F\uFF00-\uFFEF]+$/u;

/** Only accept full titles with a safety margin. Complex scripts, combining marks,
 * emoji and borderline multi-line punctuation still defer to the browser's DOM layout. */
export function fitsFullTitle(
	content: string,
	width: number,
	height: number,
	snapshot: TextFitStyleSnapshot
): boolean {
	if (!snapshot.canUseCanvas || height < snapshot.lineHeightPx + MARGIN_PX || width <= MARGIN_PX)
		return false;
	if (!SIMPLE_BMP_TEXT_RE.test(content)) return false;
	const ctx = getMeasureContext();
	if (!ctx) return false;
	if (ctx.font !== snapshot.canvasFont) ctx.font = snapshot.canvasFont;

	const pureHan = PURE_HAN_RE.test(content);
	const safeWidth = width - (pureHan ? MARGIN_PX : 4);
	if (safeWidth <= 0) return false;

	const normalized = content.includes(' ') ? content.replace(/\s+/g, ' ').trim() : content;
	if (ctx.measureText(normalized).width <= safeWidth) {
		return true;
	}

	const cache = getCharCache(snapshot.canvasFont);
	const lines = countBreakAllLines(normalized, safeWidth, 0, (ch) =>
		measureCharWidth(ctx, cache, ch)
	);
	// Pure Han and mixed Han/ASCII/space break at every character under `word-break: break-all`.
	// Titles containing punctuation (e.g. CJK brackets) reserve one extra line for kinsoku rules.
	const effectiveLines = HAN_OR_ALNUM_SPACE_RE.test(normalized) ? lines : lines + 1;
	return effectiveLines * snapshot.lineHeightPx + MARGIN_PX <= height;
}

/** Predict the browser's binary search path. The DOM still decides what fits. */
export function estimateTitleFit(
	content: string,
	width: number,
	height: number,
	snapshot: TextFitStyleSnapshot
): boolean {
	const ctx = getMeasureContext();
	if (!ctx || !snapshot.canUseCanvas) return false;
	if (ctx.font !== snapshot.canvasFont) ctx.font = snapshot.canvasFont;
	const cache = getCharCache(snapshot.canvasFont);
	const lines = countBreakAllLines(content, width, snapshot.letterSpacingPx, (ch) =>
		measureCharWidth(ctx, cache, ch)
	);
	return lines * snapshot.lineHeightPx <= height + 0.5;
}
