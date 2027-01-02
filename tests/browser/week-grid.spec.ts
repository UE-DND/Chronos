import { expect, test } from './fixtures';
import type { Locator } from '@playwright/test';
import fixture from '../../packages/core/tests/fixtures/timetable.json' with { type: 'json' };
import { encodeSharePayload } from '../../packages/plugins/codec-share/src/share-link/chronos-share-link-codec.ts';

async function scrollWeekTo(region: Locator, top: number) {
	// scrollTop changes synchronously, but the grid records it on the next scroll event.
	await region.evaluate(async (node, top) => {
		if (node.scrollTop === top) return;
		const scrolled = new Promise<void>((resolve) =>
			node.addEventListener('scroll', () => resolve(), { once: true })
		);
		node.scrollTo(0, top);
		await scrolled;
	}, top);
	await expect(region).toHaveJSProperty('scrollTop', top);
}

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 740 });
	await page.clock.setFixedTime(new Date('2026-03-31T12:00:00Z'));
	await page.addInitScript(() =>
		localStorage.setItem('chronos:/Chronos:chronos_preferences:timetable_layout_mode', 'fixed')
	);
	const payload = await encodeSharePayload({
		...fixture,
		academicConfig: {
			...fixture.academicConfig,
			periodTimes: Array.from({ length: 12 }, (_, i) => ({
				index: i + 1,
				startTime: `${String(i + 8).padStart(2, '0')}:00`,
				endTime: `${String(i + 8).padStart(2, '0')}:45`
			}))
		}
	});
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	await expect(page.locator('.timetable-grid-body')).toHaveCount(3);
});

test('scrolling vertically and opening a course keep the same week grids mounted', async ({
	page
}) => {
	const pager = page.locator('.timetable-week-pager');
	const grids = pager.locator('.timetable-grid-body');
	const current = pager.locator('.timetable-week-page').nth(4);
	const region = current.getByRole('region');
	await region.hover();
	const initial = await region.evaluate((el) => el.scrollTop);
	await page.mouse.wheel(0, initial > 0 ? -100 : 100);
	await expect.poll(() => region.evaluate((el) => el.scrollTop)).not.toBe(initial);
	expect(await grids.count()).toBe(3);
	const card = current.locator('.course-capsule').first();
	await card.hover();
	await page.mouse.down();
	expect(await grids.count()).toBe(3);
	await page.mouse.up();
	await expect(page.getByRole('button', { name: '编辑课程', exact: true })).toBeVisible();
});

test('paging away and back keeps dates, courses and vertical scroll specific to each week', async ({
	page
}) => {
	const pages = page.locator('.timetable-week-page');
	const slider = page.locator('#week-indicator');
	const fifth = pages.nth(4);
	const eighth = pages.nth(7);
	await scrollWeekTo(fifth.getByRole('region'), 130);

	for (let i = 0; i < 3; i++) await slider.press('ArrowRight');
	await expect(eighth).toBeInViewport({ ratio: 0.99 });
	await expect(eighth.locator('span.timetable-chrome-top-text').first()).toHaveText('20');
	await expect(eighth.getByRole('button', { name: /大学英语/ })).toHaveCount(1);
	await expect(eighth.getByRole('region')).toHaveJSProperty('scrollTop', 0);
	await scrollWeekTo(eighth.getByRole('region'), 240);

	for (let i = 0; i < 3; i++) await slider.press('ArrowLeft');
	await expect(fifth).toBeInViewport({ ratio: 0.99 });
	await expect(fifth.locator('span.timetable-chrome-top-text').first()).toHaveText('30');
	await expect(fifth.getByRole('button', { name: /大学英语/ })).toHaveCount(0);
	await expect(fifth.getByRole('region')).toHaveJSProperty('scrollTop', 130);
});

test('scrubbing previews the selected week, restores a cancelled scroll and commits the last move', async ({
	page
}) => {
	const pager = page.locator('.timetable-week-pager');
	const pages = pager.locator('.timetable-week-page');
	const slider = page.locator('#week-indicator');
	const title = page.locator('.timetable-week-top-bar p');
	const origin = pages.nth(4);
	const region = origin.getByRole('region');
	await scrollWeekTo(region, 130);
	await slider.hover();
	const box = (await slider.boundingBox())!;
	const x = box.x + box.width / 2;
	const y = box.y + box.height / 2;
	const begin = async () => {
		await slider.hover();
		await page.mouse.down();
		await expect(page.locator('.capsule-indicator--expanded')).toBeVisible();
	};
	await begin();
	await page.mouse.move(x + 110, y);
	await expect(title).toHaveText('第 16 周');
	await expect(slider).toHaveAttribute('aria-valuenow', '16');
	await expect(origin).toBeInViewport();
	await expect(origin.locator('span.timetable-chrome-top-text').first()).toHaveText('15');
	await expect(origin.getByRole('button', { name: /大学英语/ })).toHaveCount(1);
	await expect(region).toHaveJSProperty('scrollTop', 0);
	await slider.dispatchEvent('pointercancel', { pointerId: 1, pointerType: 'mouse' });
	await page.mouse.up();
	await expect(title).toContainText('第 5 周');
	await expect(region).toHaveJSProperty('scrollTop', 130);
	await expect(origin.getByRole('button', { name: /大学英语/ })).toHaveCount(0);

	await begin();
	await page.mouse.move(x - 60, y);
	await expect(title).toHaveText('第 1 周');
	await page.mouse.move(x + 90, y);
	await page.mouse.up();
	await expect(pages.nth(13)).toBeInViewport({ ratio: 0.99 });
	await expect(title).toHaveText('第 14 周');
	await expect(pages.nth(13).getByRole('button', { name: /大学英语/ })).toHaveCount(1);
	await expect(pages.nth(12).getByRole('button', { name: /大学英语/ })).toHaveCount(0);
	await slider.press('ArrowLeft');
	await expect(pages.nth(12)).toBeInViewport({ ratio: 0.99 });
	await expect(title).toHaveText('第 13 周');
});
