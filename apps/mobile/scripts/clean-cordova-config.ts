import { rmSync, statSync } from 'node:fs';

// Capacitor writes a Cordova config even when it emits an empty Cordova runtime.
if (process.env.CAPACITOR_PLATFORM_NAME === 'android') {
	const main = 'android/app/src/main';
	if (statSync(`${main}/assets/public/cordova.js`).size === 0) {
		rmSync(`${main}/res/xml/config.xml`, { force: true });
	}
}
