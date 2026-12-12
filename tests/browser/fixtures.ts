import { test as base, expect, type BrowserContext } from '@playwright/test';

export const ONBOARDING_SEEN_KEY = 'chronos:/Chronos:chronos:onboarding-seen';

export async function routeLocalMarket(context: BrowserContext): Promise<void> {
	await context.route('https://ue-dnd.github.io/Chronos/plugins/releases/**', async (route) => {
		const url = new URL(route.request().url());
		const path = url.pathname.replace('/Chronos/plugins/releases/', '/__e2e/market/');
		const response = await route.fetch({ url: `http://127.0.0.1:4179${path}${url.search}` });
		await route.fulfill({ response });
	});
}

export const test = base.extend<{ skipOnboardingSeen: boolean; e2eSetup: void }>({
	skipOnboardingSeen: [false, { option: true }],
	e2eSetup: [
		async ({ page, request, skipOnboardingSeen }, use) => {
			await request.post('/__e2e/deploy?build=old');
			if (!skipOnboardingSeen) {
				await page.addInitScript((key) => {
					localStorage.setItem(key, '1');
				}, ONBOARDING_SEEN_KEY);
			}
			await use();
		},
		{ auto: true }
	]
});

export { expect };
