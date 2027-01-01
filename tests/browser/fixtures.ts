import { test as base, expect, type BrowserContext } from '@playwright/test';

const ONBOARDING_SEEN_KEY = 'chronos:/Chronos:chronos:onboarding-seen';

export async function routeLocalMarket(context: BrowserContext): Promise<void> {
	await context.route('https://ue-dnd.github.io/Chronos/plugins/releases/**', async (route) => {
		const url = new URL(route.request().url());
		const path = url.pathname.replace('/Chronos/plugins/releases/', '/__e2e/market/');
		const response = await route.fetch({ url: `http://127.0.0.1:4179${path}${url.search}` });
		await route.fulfill({ response });
	});
}

export const test = base.extend<{ e2eSetup: void }>({
	e2eSetup: [
		async ({ page, request }, use) => {
			await request.post('/__e2e/deploy?build=old');
			await page.addInitScript((key) => {
				localStorage.setItem(key, '1');
			}, ONBOARDING_SEEN_KEY);
			await use();
		},
		{ auto: true }
	]
});

export { expect };
