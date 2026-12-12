import { PREFERENCE_STORAGE_KEYS, type NativeHapticRequest } from '@chronos/core';
import { readStoredPreferenceRaw } from '../motion/motion';
import { CHRONOS_NATIVE_BRIDGE_KEY, getNativeBridge } from '../platform/native-bridge';

export { CHRONOS_NATIVE_BRIDGE_KEY, getNativeBridge as getNativeHapticBridge };

const hasNavigatorVibrate = (): boolean =>
	typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

const canNavigatorVibrate = (): boolean =>
	hasNavigatorVibrate() &&
	(!('userActivation' in navigator) || navigator.userActivation.hasBeenActive);

export const isVibrationSupported = (): boolean =>
	hasNavigatorVibrate() || getNativeBridge() !== null;

export function isHapticFeedbackEnabled(): boolean {
	const raw = readStoredPreferenceRaw(PREFERENCE_STORAGE_KEYS.hapticFeedbackEnabled);
	return raw !== undefined && raw !== '0' && raw !== 'false';
}

function vibrateFallback(pattern: number | number[]): boolean {
	if (!canNavigatorVibrate()) return false;
	try {
		return navigator.vibrate(pattern);
	} catch {
		return false;
	}
}

function trigger(call: NativeHapticRequest, fallbackPattern: number | number[]): boolean {
	if (!isHapticFeedbackEnabled()) return false;
	const bridge = getNativeBridge();
	if (bridge) {
		void bridge.callNative('haptic', call.method, call.params ?? {}).catch(() => {
			vibrateFallback(fallbackPattern);
		});
		return true;
	}
	return vibrateFallback(fallbackPattern);
}

export const haptic = {
	selection: (): boolean => trigger({ method: 'selection' }, 15),
	light: (): boolean => trigger({ method: 'vibrate', params: { duration: 12 } }, 12),
	medium: (): boolean => trigger({ method: 'impact', params: { style: 'medium' } }, 50),
	heavy: (): boolean => trigger({ method: 'impact', params: { style: 'heavy' } }, 80),
	success: (): boolean =>
		trigger({ method: 'notification', params: { type: 'success' } }, [30, 60, 40]),
	warning: (): boolean =>
		trigger({ method: 'notification', params: { type: 'warning' } }, [50, 60, 50]),
	cancel: (): boolean => vibrateFallback(0)
};
