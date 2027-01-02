import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'org.uednd.chronos',
	appName: 'Chronos',
	webDir: '../web/build',
	android: {
		// Tailwind 4 needs Chromium 111; AbortSignal.any in app/plugins needs 116.
		minWebViewVersion: 116
	},
	server: {
		androidScheme: 'https',
		errorPath: 'webview-error.html'
	},
	plugins: {
		App: {
			// Let Android own back at the root, including predictive back animations.
			disableBackButtonHandler: true
		},
		SystemBars: {
			// Match app.html before the WebView has parsed its viewport meta tag.
			initialViewportFitValueHint: 'cover'
		},
		SplashScreen: {
			// Hand off to the HTML fallback even if startup fails before the bridge is ready.
			launchShowDuration: 2000
		}
	}
};

export default config;
