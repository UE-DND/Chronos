import { expect, test } from './fixtures';
import fixture from '../../packages/core/tests/fixtures/timetable.json' with { type: 'json' };
import { encodeSharePayload } from '../../packages/plugins/codec-share/src/share-link/chronos-share-link-codec.ts';

test('scrolling vertically and opening a course keep the same week grids mounted', async ({
	page
}) => {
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
	const pager = page.locator('.timetable-week-pager');
	const grids = pager.locator('.timetable-grid-body');
	await expect(grids).toHaveCount(3);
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
