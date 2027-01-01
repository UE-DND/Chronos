import { expect, test } from './fixtures';
import { type Page } from '@playwright/test';
import fixture from '../../packages/core/tests/fixtures/timetable.json' with { type: 'json' };
import type { Timetable } from '../../packages/core/src/domain/timetable';
import { encodeSharePayload } from '../../packages/plugins/codec-share/src/share-link/chronos-share-link-codec';

const source: Timetable = {
	...fixture,
	name: '长按编辑回归',
	academicConfig: {
		...fixture.academicConfig,
		termStartDate: '2026-03-02',
		startWeek: 1,
		endWeek: 2
	},
	courses: [
		{
			...fixture.courses[0]!,
			name: '验证课程',
			dayOfWeek: 1,
			startPeriod: 1,
			endPeriod: 1,
			weeks: [1, 2]
		}
	]
};
const payload = await encodeSharePayload(source);

async function storedCourses(page: Page) {
	return page.evaluate(
		() =>
			new Promise<{ name: string; dayOfWeek: number; startPeriod: number; weeksCsv: string }[]>(
				(resolve, reject) => {
					const request = indexedDB.open('chronos:/Chronos:db');
					request.onerror = () => reject(request.error);
					request.onsuccess = () => {
						const db = request.result;
						const read = db.transaction('courses').objectStore('courses').getAll();
						read.onsuccess = () => {
							resolve(read.result);
							db.close();
						};
						read.onerror = () => reject(read.error);
					};
				}
			)
	);
}

test('shared edit controls and week deletion persist across reload', async ({ page }) => {
	await page.setViewportSize({ width: 430, height: 932 });
	await page.clock.install({ time: new Date('2026-03-02T08:00:00+08:00') });
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	await expect.poll(() => storedCourses(page)).toHaveLength(1);
	await page.goto('/Chronos/');
	const card = page
		.locator('.timetable-week-page')
		.first()
		.locator('.course-capsule[aria-label^="验证课程"]');
	await expect(card).toBeVisible();
	async function hold() {
		await card.hover();
		const box = (await card.boundingBox())!;
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await page.mouse.down();
		await page.clock.runFor(500);
		await expect(page.locator('.timetable-delete-zone')).toBeVisible();
	}
	await hold();
	await page.mouse.up();
	const edit = page.getByRole('button', { name: '编辑课表', exact: true });
	await expect(edit).toBeVisible();
	await page.getByRole('button', { name: '布局选项', exact: true }).click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await edit.click();
	await expect(page).toHaveURL(/\/timetable\/details$/);
	await page.goBack();
	await expect(card).toBeVisible();
	await hold();
	await page.mouse.up();
	await page.getByRole('button', { name: '新增课程', exact: true }).click();
	await expect(page).toHaveURL(/\/timetable\/course-editor/);
	await page.goBack();
	await expect(card).toBeVisible();

	async function requestDeletion() {
		await hold();
		const zone = (await page.locator('.timetable-delete-zone').boundingBox())!;
		await page.mouse.move(zone.x + zone.width / 2, zone.y + zone.height / 2, { steps: 12 });
		await expect(page.locator('.timetable-delete-zone--active')).toBeVisible();
		await page.mouse.up();
		await expect(page.getByRole('dialog')).toBeVisible();
		await expect(page.getByRole('dialog')).toContainText('仅删除第 1 周');
	}
	await requestDeletion();
	await page.getByRole('button', { name: '取消', exact: true }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	expect((await storedCourses(page))[0]?.weeksCsv).toBe('1,2');
	await expect(card).toBeVisible();
	await requestDeletion();
	await page.getByRole('button', { name: '删除', exact: true }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect.poll(async () => (await storedCourses(page))[0]?.weeksCsv).toBe('2');
	await expect(card).toHaveCount(0);
	await page.reload();
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
	await expect(card).toHaveCount(0);
	expect((await storedCourses(page))[0]?.weeksCsv).toBe('2');
});

test.describe('first edit without cached controls', () => {
	test.use({ serviceWorkers: 'block', viewport: { width: 430, height: 932 } });
	test('a drop in the bottom bar requests confirmation before the controls finish loading', async ({
		page
	}) => {
		await page.clock.install({ time: new Date('2026-03-02T08:00:00+08:00') });
		await page.goto(`/Chronos/s#${payload}`);
		await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
		const card = page.locator('.course-capsule[aria-label^="验证课程"]').first();
		await expect(card).toBeVisible();
		const before = await storedCourses(page);
		const held = Promise.withResolvers<void>();
		const requested = Promise.withResolvers<void>();
		await page.route(
			'**/_app/immutable/**/*.js',
			async (route) => {
				requested.resolve();
				await held.promise;
				await route.continue();
			},
			{ times: 1 }
		);
		try {
			await card.hover();
			await page.mouse.down();
			await page.clock.runFor(550);
			await requested.promise;
			const bar = page.locator('.timetable-delete-zone');
			await expect(bar).toBeVisible();
			const box = (await bar.boundingBox())!;
			await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			await page.mouse.up();
			await expect(page.getByRole('dialog')).toContainText('仅删除第 1 周');
			expect(await storedCourses(page)).toEqual(before);
		} finally {
			held.resolve();
		}
	});
});

test.describe('single-week touch course drop', () => {
	test.use({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true });

	test('saves a long-press course drop for only the displayed week', async ({ page }) => {
		const dropSource = structuredClone(fixture) as Timetable;
		dropSource.courses = [
			{
				...dropSource.courses[0]!,
				name: '拖放验证',
				dayOfWeek: 2,
				startPeriod: 3,
				endPeriod: 4,
				weeks: []
			}
		];
		const dropPayload = await encodeSharePayload(dropSource);
		await page.goto('/Chronos/');
		await page.goto(`/Chronos/s#${dropPayload}`);
		await expect(page.getByRole('heading', { name: dropSource.name })).toBeVisible();
		await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
		await expect.poll(() => storedCourses(page)).toHaveLength(1);
		await page.goto('/Chronos/');
		const pager = page.locator('.timetable-week-pager');
		await expect(pager).toBeVisible();
		// Initial scroll synchronization suppresses events for 150 ms.
		await page.waitForTimeout(180);
		const position = () =>
			pager.evaluate(
				(node) => (node as HTMLElement).scrollLeft / (node as HTMLElement).clientWidth
			);
		const initial = await position();
		const week = Math.round(initial) + (dropSource.academicConfig.startWeek ?? 1);
		const card = pager
			.locator('.timetable-week-page')
			.nth(Math.round(initial))
			.locator('.course-capsule')
			.first();
		await expect(card).toBeVisible();
		const rect = (await card.boundingBox())!;
		const start = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.dispatchTouchEvent', {
			type: 'touchStart',
			touchPoints: [{ ...start, id: 1 }]
		});
		await page.waitForTimeout(550);
		for (let step = 1; step <= 5; step++) {
			await cdp.send('Input.dispatchTouchEvent', {
				type: 'touchMove',
				touchPoints: [{ x: start.x + (rect.width * 1.3 * step) / 5, y: start.y, id: 1 }]
			});
		}
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await cdp.detach();
		const readCourses = async () =>
			(await storedCourses(page)).map((row) => ({
				...row,
				weeks: row.weeksCsv ? row.weeksCsv.split(',').map(Number) : []
			}));
		await expect
			.poll(
				async () =>
					(await readCourses()).filter(
						(course) =>
							course.name === '拖放验证' && course.dayOfWeek !== 2 && course.weeks.includes(week)
					).length
			)
			.toBe(1);
		const courses = await readCourses();
		expect(courses.find((course) => course.dayOfWeek === 2)?.weeks).not.toContain(week);
		await expect.poll(position).toBeCloseTo(initial, 1);
		await expect(card).toBeVisible();
		await page.reload();
		await expect(pager).toBeVisible();
		expect((await readCourses()).find((course) => course.dayOfWeek !== 2)?.weeks).toEqual([week]);
	});
});
