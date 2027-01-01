import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
	CHRONOS_NATIVE_BRIDGE_KEY,
	getNativeHapticBridge,
	haptic,
	isVibrationSupported
} from './haptic';

const mockLocalStorage = new Map<string, string>();

function enableHaptic() {
	mockLocalStorage.set('chronos:/:chronos_preferences:haptic_feedback_enabled', '1');
}

function disableHaptic() {
	mockLocalStorage.set('chronos:/:chronos_preferences:haptic_feedback_enabled', '0');
}

function stubNavigatorVibrate(
	vibrate?: ReturnType<typeof vi.fn>,
	userActivation?: { hasBeenActive: boolean }
) {
	Object.defineProperty(globalThis, 'navigator', {
		value: {
			...(vibrate ? { vibrate } : {}),
			...(userActivation !== undefined ? { userActivation } : {})
		},
		writable: true,
		configurable: true
	});
	return vibrate;
}

function clearNativeBridge() {
	Reflect.deleteProperty(globalThis as object, CHRONOS_NATIVE_BRIDGE_KEY);
	if (typeof window !== 'undefined') {
		Reflect.deleteProperty(window as object, CHRONOS_NATIVE_BRIDGE_KEY);
	}
}

function installNativeBridge(callNative: ReturnType<typeof vi.fn>) {
	const bridge = { callNative };
	Object.defineProperty(globalThis, CHRONOS_NATIVE_BRIDGE_KEY, {
		value: bridge,
		writable: true,
		configurable: true
	});
	if (typeof window !== 'undefined') {
		Object.defineProperty(window, CHRONOS_NATIVE_BRIDGE_KEY, {
			value: bridge,
			writable: true,
			configurable: true
		});
	}
	return bridge;
}

describe('haptic feedback service', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		mockLocalStorage.clear();
		clearNativeBridge();
		vi.stubGlobal('localStorage', {
			getItem: (k: string) => mockLocalStorage.get(k) ?? null,
			setItem: (k: string, v: string) => mockLocalStorage.set(k, v),
			removeItem: (k: string) => mockLocalStorage.delete(k)
		});
		// Ensure window exists for bridge detection in node/vitest
		if (typeof window === 'undefined') {
			vi.stubGlobal('window', globalThis);
		}
	});

	it('treats injected native bridge as haptic support without vibrate', () => {
		stubNavigatorVibrate();
		expect(isVibrationSupported()).toBe(false);

		installNativeBridge(vi.fn(async () => undefined));
		expect(isVibrationSupported()).toBe(true);
		expect(getNativeHapticBridge()).not.toBeNull();
	});

	it('ignores non-bridge injections on __CHRONOS_NATIVE__', () => {
		stubNavigatorVibrate();
		Object.defineProperty(globalThis, CHRONOS_NATIVE_BRIDGE_KEY, {
			value: { notCallNative: true },
			writable: true,
			configurable: true
		});
		if (typeof window !== 'undefined') {
			Object.defineProperty(window, CHRONOS_NATIVE_BRIDGE_KEY, {
				value: { notCallNative: true },
				writable: true,
				configurable: true
			});
		}
		expect(getNativeHapticBridge()).toBeNull();
		expect(isVibrationSupported()).toBe(false);
	});

	it('does not trigger vibration when disabled by user', () => {
		const mockVibrate = stubNavigatorVibrate(vi.fn(() => true))!;
		disableHaptic();

		expect(haptic.light()).toBe(false);
		expect(mockVibrate).not.toHaveBeenCalled();
	});

	it('prefers native bridge over vibrate for impact/notification/selection', async () => {
		const mockVibrate = stubNavigatorVibrate(vi.fn(() => true))!;
		const callNative = vi.fn(async () => undefined);
		installNativeBridge(callNative);
		enableHaptic();

		expect(haptic.selection()).toBe(true);
		expect(haptic.light()).toBe(true);
		expect(haptic.medium()).toBe(true);
		expect(haptic.heavy()).toBe(true);
		expect(haptic.success()).toBe(true);
		expect(haptic.warning()).toBe(true);

		await vi.waitFor(() => expect(callNative).toHaveBeenCalledTimes(6));

		expect(callNative).toHaveBeenCalledWith('haptic', 'selection', {});
		expect(callNative).toHaveBeenCalledWith('haptic', 'vibrate', { duration: 12 });
		expect(callNative).toHaveBeenCalledWith('haptic', 'impact', { style: 'medium' });
		expect(callNative).toHaveBeenCalledWith('haptic', 'impact', { style: 'heavy' });
		expect(callNative).toHaveBeenCalledWith('haptic', 'notification', { type: 'success' });
		expect(callNative).toHaveBeenCalledWith('haptic', 'notification', { type: 'warning' });
		expect(mockVibrate).not.toHaveBeenCalled();
	});

	it('falls back to vibrate when native bridge rejects', async () => {
		const mockVibrate = stubNavigatorVibrate(vi.fn(() => true))!;
		const callNative = vi.fn(async () => {
			throw new Error('no haptic hardware');
		});
		installNativeBridge(callNative);
		enableHaptic();

		expect(haptic.light()).toBe(true);
		await vi.waitFor(() => expect(mockVibrate).toHaveBeenCalledWith(12));
		expect(callNative).toHaveBeenCalledWith('haptic', 'vibrate', { duration: 12 });
	});

	it('does not call native bridge when preference is off', () => {
		const mockVibrate = stubNavigatorVibrate(vi.fn(() => true))!;
		const callNative = vi.fn(async () => undefined);
		installNativeBridge(callNative);
		disableHaptic();

		expect(haptic.light()).toBe(false);
		expect(callNative).not.toHaveBeenCalled();
		expect(mockVibrate).not.toHaveBeenCalled();
	});

	it('suppresses vibrate when navigator.userActivation.hasBeenActive is false', () => {
		const mockVibrate = stubNavigatorVibrate(
			vi.fn(() => true),
			{ hasBeenActive: false }
		)!;
		enableHaptic();

		expect(haptic.heavy()).toBe(false);
		expect(mockVibrate).not.toHaveBeenCalled();

		expect(haptic.cancel()).toBe(false);
		expect(mockVibrate).not.toHaveBeenCalled();
	});

	it('allows vibrate when navigator.userActivation.hasBeenActive is true', () => {
		const mockVibrate = stubNavigatorVibrate(
			vi.fn(() => true),
			{ hasBeenActive: true }
		)!;
		enableHaptic();

		expect(haptic.heavy()).toBe(true);
		expect(mockVibrate).toHaveBeenCalledWith(80);
	});
});
