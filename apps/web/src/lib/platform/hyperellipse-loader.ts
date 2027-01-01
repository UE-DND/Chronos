const CORNER_SHAPE_VAR = '--corner-shape';
const NATIVE_BRIDGE_CSS = `@property ${CORNER_SHAPE_VAR}{syntax:"*";inherits:false;}@supports (corner-shape:squircle){:where(*){corner-shape:var(${CORNER_SHAPE_VAR},round);}}`;

let nativeBridgeInjected = false;
let polyfillLoad: Promise<void> | null = null;

function supportsNativeCornerShape(): boolean {
	return (
		typeof CSS !== 'undefined' &&
		typeof CSS.supports === 'function' &&
		CSS.supports('corner-shape', 'squircle')
	);
}

function injectNativeBridge(): void {
	if (nativeBridgeInjected || typeof document === 'undefined' || !document.head) return;
	nativeBridgeInjected = true;
	const style = document.createElement('style');
	style.setAttribute('data-hyperellipse', 'bridge');
	style.textContent = NATIVE_BRIDGE_CSS;
	document.head.appendChild(style);
}

function rulesContainCornerShape(rules: CSSRuleList): boolean {
	for (const rule of rules) {
		if (rule instanceof CSSStyleRule) {
			if (rule.style.getPropertyValue(CORNER_SHAPE_VAR).trim()) return true;
			continue;
		}
		if ('cssRules' in rule && rule.cssRules) {
			if (rulesContainCornerShape(rule.cssRules as CSSRuleList)) return true;
		}
	}
	return false;
}

function documentUsesCornerShape(): boolean {
	if (typeof document === 'undefined' || !document.styleSheets) return false;
	for (const sheet of Array.from(document.styleSheets)) {
		const owner = sheet.ownerNode;
		if (owner instanceof Element && owner.hasAttribute('data-hyperellipse')) continue;
		try {
			if (sheet.cssRules && rulesContainCornerShape(sheet.cssRules)) return true;
		} catch {
			// Cross-origin stylesheet; skip safely.
		}
	}
	return false;
}

/**
 * Enable CSS `corner-shape` support with zero startup overhead when unused:
 * - Native browsers get the 1-line `@property` bridge without downloading the polyfill.
 * - Non-native browsers only load `hyperellipse` if a stylesheet or plugin CSS declares `--corner-shape`.
 */
export async function ensureHyperellipseIfNeeded(cssHint?: string): Promise<void> {
	if (typeof document === 'undefined') return;
	if (supportsNativeCornerShape()) {
		injectNativeBridge();
		return;
	}
	if (polyfillLoad) return polyfillLoad;
	const needed =
		cssHint !== undefined ? cssHint.includes(CORNER_SHAPE_VAR) : documentUsesCornerShape();
	if (!needed) return;
	polyfillLoad = import('hyperellipse')
		.then(({ registerHyperellipse }) => {
			registerHyperellipse();
		})
		.catch((error) => {
			polyfillLoad = null;
			console.error('[hyperellipse] Failed to load corner-shape polyfill:', error);
		});
	return polyfillLoad;
}
