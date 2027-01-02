import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true });

test.beforeEach(async ({ page, request }) => {
	await request.post('/__e2e/deploy?build=old');
	await page.addInitScript(() => {
		localStorage.setItem('chronos:/Chronos:chronos:onboarding-seen', '1');
		window.requestIdleCallback = () => 1;
		window.cancelIdleCallback = () => {};
	});
});

test('starts and reloads offline without idle callbacks or a touch', async ({ page, context }) => {
	await context.route('https://ue-dnd.github.io/**', () => new Promise<void>(() => {}));
	await page.goto('/Chronos/');
	await expect(page.getByRole('tab', { name: '课表', exact: true })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
	await page.evaluate(() => navigator.serviceWorker.ready);
	await expect
		.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
		.toBe(true);
	await context.setOffline(true);
	await page.reload();
	await expect(page.getByRole('tab', { name: '课表', exact: true })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
	await expect(page.locator('[data-startup-state]')).toHaveCount(0);
	await expect
		.poll(() => page.evaluate(() => performance.getEntriesByName('chronos-display-content').length))
		.toBeGreaterThan(0);

	await page.goto('/Chronos/about/developer');
	await page.getByText('English', { exact: true }).first().click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(page.getByText('Developer', { exact: true }).first()).toBeVisible();
	await page.getByText('简体中文', { exact: true }).first().click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
	await expect(page.getByText('开发者页面', { exact: true }).first()).toBeVisible();
});

test('opens the install dialog on demand offline and remembers snoozing', async ({
	page,
	context
}) => {
	await page.goto('/Chronos/');
	await expect
		.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
		.toBe(true);
	await context.setOffline(true);
	await page.evaluate(() =>
		window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }))
	);
	const dialog = page.getByRole('dialog', { name: '安装 Chronos' });
	await expect(dialog).toBeVisible();
	await dialog.getByRole('button', { name: '稍后' }).click();
	await expect(dialog).toHaveCount(0);
	expect(
		await page.evaluate(
			() =>
				Number(localStorage.getItem('chronos:/Chronos:chronos:pwa-install-snoozed-until')) >
				Date.now()
		)
	).toBe(true);
});

test.describe('bounded startup failures', () => {
	test.use({ serviceWorkers: 'block' });
	test('shows a core failure instead of a blank page when the theme cannot finish loading', async ({
		page,
		context
	}) => {
		await page.clock.install();
		await context.route('**/theme-m3.manifest.json*', () => new Promise<void>(() => {}));
		const themeRequested = page.waitForRequest('**/theme-m3.manifest.json*');
		await page.goto('/Chronos/');
		// The core deadline starts after hydration, before the theme request.
		await themeRequested;
		await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
		await page.clock.runFor(25_100);
		await expect(page.locator('[data-startup-state="failed"]')).toBeVisible();
		await expect(page.getByRole('button', { name: '重新启动', exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: '进入课表', exact: true })).toHaveCount(0);
		await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
		await expect(page.getByRole('alert')).toBeVisible();
	});
	test('shows plugin timeout and keeps an explicit timetable choice after a late response', async ({
		page,
		context
	}) => {
		await page.clock.install();
		let release!: () => void;
		let finished!: () => void;
		const released = new Promise<void>((resolve) => {
			release = resolve;
		});
		const completed = new Promise<void>((resolve) => {
			finished = resolve;
		});
		await context.route('**/codec-share.manifest.json*', async (route) => {
			const response = await route.fetch();
			await released;
			await route.fulfill({ response });
			finished();
		});
		const pluginRequested = page.waitForRequest('**/codec-share.manifest.json*');
		await page.goto('/Chronos/');
		await pluginRequested;
		await expect(page.getByRole('tab', { name: '课表', exact: true })).toHaveAttribute(
			'aria-selected',
			'true'
		);
		await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
		await expect(page.locator('[data-startup-state]')).toHaveCount(0);
		await page.getByRole('tab', { name: '我的', exact: true }).click();
		await page.getByRole('link', { name: '导入课程表', exact: true }).click();
		await expect(page.locator('[data-startup-state="loading"]')).toBeVisible();
		await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
		await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
		await page.clock.runFor(10_100);
		await expect(page.locator('[data-startup-state="failed"]')).toBeVisible();
		await expect(page.getByRole('alert')).toBeVisible();
		await page.getByRole('button', { name: '进入课表', exact: true }).click();
		await page.clock.runFor(100);
		await expect(page.getByRole('tab', { name: '课表', exact: true })).toHaveAttribute(
			'aria-selected',
			'true'
		);
		release();
		await completed;
		await page.clock.runFor(100);
		await expect(page.getByRole('tab', { name: '课表', exact: true })).toHaveAttribute(
			'aria-selected',
			'true'
		);
		await expect(page.locator('[data-startup-state]')).toHaveCount(0);
		await page.clock.resume();
		await page.getByRole('tab', { name: '我的', exact: true }).click();
		await page.getByRole('link', { name: '导入课程表', exact: true }).click();
		await expect(page.locator('[data-startup-state="failed"]')).toBeVisible();
	});
});

test.describe('session language', () => {
	test.use({ serviceWorkers: 'block' });

	test('updates the mounted tab labels and accessible names without losing selection', async ({
		page
	}) => {
		await page.goto('/Chronos/');
		await page.getByRole('tab', { name: '我的' }).click();
		for (const [about, build, language, back, timetable, mine] of [
			['关于 Chronos', '构建时间', 'English', 'Back', 'Timetable', 'Mine'],
			['About Chronos', 'Build time', '简体中文', '返回', '课表', '我的']
		]) {
			await page.getByRole('link', { name: about }).click();
			await page.getByRole('button', { name: build }).click({ clickCount: 5 });
			await page.getByText(language, { exact: true }).first().click();
			const goBack = page.getByRole('button', { name: back, exact: true });
			await goBack.click();
			await expect(page).toHaveURL('/Chronos/about');
			await goBack.click();
			await expect(page.getByRole('tab', { name: timetable, exact: true })).toHaveText(timetable);
			await expect(page.getByRole('tab', { name: mine, selected: true })).toHaveText(mine);
		}
	});

	test('keeps the active dictionary and selection after a language download fails', async ({
		page
	}) => {
		await page.goto('/Chronos/about/developer');
		const english = page.getByText('English', { exact: true }).first();
		await expect(english).toBeVisible();
		await page.route('**/_app/immutable/**/*.js', (route) => route.abort());
		await english.click();
		await expect(page.getByText('加载失败，请重试', { exact: true })).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
		await expect(page.getByText('开发者页面', { exact: true }).first()).toBeVisible();
		await expect(page.getByRole('radio', { name: '简体中文' })).toBeChecked();
		await expect(page.locator('body')).not.toContainText('developer.markdown');
	});
});
