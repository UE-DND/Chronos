import { expect, test } from './fixtures';
import { type Page } from '@playwright/test';
import timetable from '../../packages/core/tests/fixtures/timetable.json' with { type: 'json' };
import { encodeSharePayload } from '../../packages/plugins/codec-share/src/share-link/chronos-share-link-codec.ts';
import type { Timetable } from '../../packages/core/src/domain/timetable';

const payload = await encodeSharePayload(timetable as Timetable);

test.use({ viewport: { width: 390, height: 844 } });

async function holdStorage(page: Page) {
	await page.evaluate(
		() =>
			new Promise<void>((resolve, reject) => {
				const open = indexedDB.open('chronos:/Chronos:db');
				open.onerror = () => reject(open.error);
				open.onsuccess = () => {
					const db = open.result;
					const transaction = db.transaction(['timetables', 'courses'], 'readwrite');
					let released = false;
					Object.assign(window, {
						releaseStorage: () => {
							released = true;
						}
					});
					transaction.oncomplete = () => db.close();
					transaction.onerror = () => reject(transaction.error);
					const keepAlive = () => {
						const read = transaction.objectStore('timetables').get('feedback-lock');
						read.onsuccess = () => {
							resolve();
							if (!released) keepAlive();
						};
					};
					keepAlive();
				};
			})
	);
}

async function releaseStorage(page: Page) {
	await page.evaluate(() => (window as unknown as { releaseStorage(): void }).releaseStorage());
}

test('layout options roll back a failed save and retry only after another user action', async ({
	page,
	request
}) => {
	await request.post('/__e2e/deploy?build=old');
	await page.clock.install({ time: new Date('2026-03-02T08:00:00+08:00') });
	await page.addInitScript(() =>
		localStorage.setItem('chronos:/Chronos:chronos:onboarding-seen', '1')
	);
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	const pager = page.locator('.timetable-week-pager');
	await expect(pager).toBeVisible();
	await pager.locator('.timetable-week-page').first().locator('.course-capsule').first().hover();
	await page.mouse.down();
	await page.clock.runFor(500);
	await expect(page.locator('.timetable-delete-zone')).toBeVisible();
	await page.mouse.up();
	await page.getByRole('button', { name: '布局选项', exact: true }).click();
	const saturday = page.getByRole('switch', { name: '显示周六', exact: true });
	await expect(saturday).toBeVisible();
	const initial = await saturday.isChecked();
	const storedSaturday = () =>
		page.evaluate(
			() =>
				new Promise<boolean>((resolve, reject) => {
					const id = localStorage.getItem(
						'chronos:/Chronos:chronos_preferences:current_timetable_id'
					);
					const open = indexedDB.open('chronos:/Chronos:db');
					open.onerror = () => reject(open.error);
					open.onsuccess = () => {
						const db = open.result;
						const read = db.transaction('timetables').objectStore('timetables').get(id!);
						read.onsuccess = () => {
							resolve(JSON.parse(read.result.configJson).viewPrefs.showSaturday);
							db.close();
						};
						read.onerror = () => {
							reject(read.error);
							db.close();
						};
					};
				})
		);
	expect(await storedSaturday()).toBe(initial);
	await page.evaluate(() => {
		const put = Object.getOwnPropertyDescriptor(IDBObjectStore.prototype, 'put')!
			.value as IDBObjectStore['put'];
		const id = localStorage.getItem('chronos:/Chronos:chronos_preferences:current_timetable_id');
		let attempts = 0;
		Object.assign(window, { layoutSaveAttempts: () => attempts });
		IDBObjectStore.prototype.put = function (value, key) {
			if (this.name === 'timetables' && value.id === id && ++attempts === 1)
				throw new DOMException('Test layout save failure', 'QuotaExceededError');
			return put.call(this, value, key);
		};
	});
	const attempts = () =>
		page.evaluate(() =>
			(window as unknown as { layoutSaveAttempts(): number }).layoutSaveAttempts()
		);
	await saturday.click();
	await expect(page.getByRole('status').filter({ hasText: '保存课表失败' })).toBeVisible();
	await expect(saturday).toBeChecked({ checked: initial });
	expect(await storedSaturday()).toBe(initial);
	expect(await attempts()).toBe(1);

	await saturday.click();
	await expect(saturday).toBeChecked({ checked: !initial });
	await expect.poll(storedSaturday).toBe(!initial);
	expect(await attempts()).toBe(2);
	expect(errors).toEqual([]);
});

test('course save stays busy until persistence finishes and reports failure', async ({ page }) => {
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
	const courseId = await page.evaluate(
		() =>
			new Promise<string>((resolve, reject) => {
				const open = indexedDB.open('chronos:/Chronos:db');
				open.onerror = () => reject(open.error);
				open.onsuccess = () => {
					const db = open.result;
					const read = db.transaction('courses').objectStore('courses').getAll();
					read.onsuccess = () => {
						resolve(read.result[0].id);
						db.close();
					};
				};
			})
	);
	await page.goto(`/Chronos/timetable/course-editor?courseId=${encodeURIComponent(courseId)}`);
	await page.getByRole('textbox', { name: '课程名称', exact: true }).fill('保存反馈测试');
	await holdStorage(page);
	await page.getByRole('button', { name: '保存', exact: true }).filter({ visible: true }).click();
	const pending = page
		.getByRole('button', { name: '保存中…', exact: true })
		.filter({ visible: true });
	await expect(pending).toBeDisabled();
	await expect(pending).toHaveAttribute('aria-busy', 'true');
	await expect(
		page.getByRole('button', { name: '删除课程', exact: true }).filter({ visible: true })
	).toBeDisabled();
	await releaseStorage(page);
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
	await page.goto(`/Chronos/timetable/course-editor?courseId=${encodeURIComponent(courseId)}`);
	await expect(page.getByRole('textbox', { name: '课程名称', exact: true })).toHaveValue(
		'保存反馈测试'
	);
	await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
	await page.evaluate(() => {
		IDBObjectStore.prototype.put = function () {
			throw new DOMException('Test write failure', 'QuotaExceededError');
		};
	});
	await page.getByRole('button', { name: '保存', exact: true }).filter({ visible: true }).click();
	await expect(page.getByRole('status').filter({ hasText: '课程保存失败，请重试' })).toBeVisible();
	await expect(
		page.getByRole('button', { name: '保存', exact: true }).filter({ visible: true })
	).toBeEnabled();
	await expect(page.getByRole('textbox', { name: '课程名称', exact: true })).toHaveValue(
		'保存反馈测试'
	);
});

test('timetable details save displays progress and recovers after a write failure', async ({
	page
}) => {
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
	await page.goto('/Chronos/timetable/details');
	await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
	await expect(page.getByRole('button', { name: '保存', exact: true })).toBeEnabled();
	await holdStorage(page);
	await page.getByRole('button', { name: '保存', exact: true }).click();
	await expect(page.getByRole('button', { name: '保存中…', exact: true })).toHaveAttribute(
		'aria-busy',
		'true'
	);
	await expect(page.getByRole('button', { name: '恢复默认设置', exact: true })).toBeDisabled();
	await releaseStorage(page);
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
	await page.goto('/Chronos/timetable/details');
	await expect(page.locator('#chronos-boot-fallback')).toBeHidden();
	await expect(page.getByRole('button', { name: '保存', exact: true })).toBeEnabled();
	await page.evaluate(() => {
		IDBObjectStore.prototype.put = function () {
			throw new DOMException('Test write failure', 'QuotaExceededError');
		};
	});
	await page.getByRole('button', { name: '保存', exact: true }).click();
	await expect(page.getByRole('status').filter({ hasText: '保存课表失败' })).toBeVisible();
	await expect(page.getByRole('button', { name: '保存', exact: true })).toBeEnabled();
});

test('course deletion displays progress and leaves a failed operation retryable', async ({
	page
}) => {
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
	const pager = page.locator('.timetable-week-pager');
	const index = await pager.evaluate((node) => Math.round(node.scrollLeft / node.clientWidth));
	await pager.locator('.timetable-week-page').nth(index).locator('.course-capsule').first().click();
	await page.getByRole('button', { name: '编辑课程', exact: true }).click();
	await page.getByRole('button', { name: '删除课程', exact: true }).click();
	const dialog = page.getByRole('dialog');
	await expect(dialog.getByRole('button', { name: '删除', exact: true })).toBeVisible();
	await holdStorage(page);
	await page.evaluate(() => {
		IDBObjectStore.prototype.delete = function () {
			throw new DOMException('Test deletion failure', 'UnknownError');
		};
	});
	await dialog.getByRole('button', { name: '删除', exact: true }).click();
	await expect(dialog.getByRole('button', { name: '删除中…', exact: true })).toBeDisabled();
	await expect(page.getByRole('button', { name: '保存', exact: true })).toBeDisabled();
	await releaseStorage(page);
	await expect(page.getByRole('status').filter({ hasText: '课程删除失败，请重试' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: '删除', exact: true })).toBeEnabled();
});

test('timetable switching and deletion show progress and recover from storage errors', async ({
	page
}) => {
	for (const source of [timetable, { ...timetable, name: '第二课表' }]) {
		await page.goto(`/Chronos/s#${await encodeSharePayload(source as Timetable)}`);
		await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
		await expect(page.locator('.timetable-week-pager')).toBeVisible();
	}
	await page.goto('/Chronos/manage-timetables');
	const target = page.getByRole('radio', { name: timetable.name, exact: true });
	await expect(target).toBeVisible();
	await holdStorage(page);
	await page.evaluate(() => {
		const setItem = Object.getOwnPropertyDescriptor(Storage.prototype, 'setItem')!
			.value as Storage['setItem'];
		Storage.prototype.setItem = function (key, value) {
			if (key === 'chronos:/Chronos:chronos_preferences:current_timetable_id')
				throw new DOMException('Test switch failure', 'QuotaExceededError');
			setItem.call(this, key, value);
		};
	});
	await page.locator('label').filter({ has: target }).click();
	await expect(target).toHaveAccessibleDescription('切换中…');
	await expect(target).toBeDisabled();
	await expect(page.getByRole('button', { name: '删除课表', exact: true })).toBeDisabled();
	await releaseStorage(page);
	await expect(page.getByRole('status').filter({ hasText: '课表切换失败，请重试' })).toBeVisible();
	await expect(target).toBeEnabled();
	await page.getByRole('button', { name: '删除课表', exact: true }).click();
	const dialog = page.getByRole('dialog');
	await expect(dialog).toContainText('第二课表');
	await holdStorage(page);
	await page.evaluate(() => {
		IDBObjectStore.prototype.delete = function () {
			throw new DOMException('Test deletion failure', 'UnknownError');
		};
	});
	await dialog.getByRole('button', { name: '删除', exact: true }).click();
	await expect(dialog.getByRole('button', { name: '删除中…', exact: true })).toHaveAttribute(
		'aria-busy',
		'true'
	);
	await releaseStorage(page);
	await expect(page.getByRole('status').filter({ hasText: '课表删除失败，请重试' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: '删除', exact: true })).toBeEnabled();
});
