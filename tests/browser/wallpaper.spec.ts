import { expect, test } from './fixtures';
import { type Page } from '@playwright/test';
import timetable from '../../packages/core/tests/fixtures/timetable.json' with { type: 'json' };
import { encodeSharePayload } from '../../packages/plugins/codec-share/src/share-link/chronos-share-link-codec.ts';
import type { Timetable } from '../../packages/core/src/domain/timetable';

const payload = await encodeSharePayload(timetable as Timetable);
const crop = (page: Page) => page.getByLabel('画布裁剪手势', { exact: true });
const confirm = (page: Page) =>
	page.getByRole('button', { name: '确认裁剪', exact: true }).filter({ visible: true });

declare global {
	interface Window {
		wallpaperCounts: {
			created: string[];
			revoked: string[];
			published: string[];
		};
		wallpaperRestoreExport: () => void;
	}
}

async function imageFile(page: Page) {
	const data = await page.evaluate(() => {
		const canvas = document.createElement('canvas');
		canvas.width = 1600;
		canvas.height = 1200;
		const ctx = canvas.getContext('2d')!;
		ctx.fillStyle = '#000';
		ctx.fillRect(0, 0, 800, 1200);
		ctx.fillStyle = '#fff';
		ctx.fillRect(800, 0, 800, 1200);
		return canvas.toDataURL('image/png').split(',')[1];
	});
	return { name: 'wallpaper.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') };
}

async function importTimetable(page: Page) {
	await page.goto(`/Chronos/s#${payload}`);
	await page.getByRole('button', { name: '导入为新课程表', exact: true }).click();
	await expect(page.locator('.timetable-week-pager')).toBeVisible();
}

async function choose(page: Page) {
	await page.locator('input[type=file]').setInputFiles(await imageFile(page));
	await expect(confirm(page)).toBeEnabled();
}

test.describe('wallpaper persistence', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('canvas failures notify once and preserve crop for retry', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await page.goto('/Chronos/wallpaper/preview');
		for (const failure of ['null', 'throw']) {
			await choose(page);
			const before = await crop(page).locator('img').getAttribute('style');
			await page.evaluate((failure) => {
				const toBlob = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'toBlob')!
					.value as HTMLCanvasElement['toBlob'];
				window.wallpaperRestoreExport = () => {
					HTMLCanvasElement.prototype.toBlob = toBlob;
				};
				HTMLCanvasElement.prototype.toBlob = function (callback) {
					if (failure === 'throw') throw new Error('Test canvas exception');
					callback(null);
				};
			}, failure);
			await confirm(page).click();
			await expect(
				page.getByRole('status').filter({ hasText: '壁纸导入失败，请重试' })
			).toHaveCount(1);
			await expect(confirm(page)).toBeEnabled();
			expect(await crop(page).locator('img').getAttribute('style')).toBe(before);
			await page.evaluate(() => window.wallpaperRestoreExport());
			await confirm(page).click();
			await expect(crop(page)).toHaveCount(0);
			await expect(
				page.getByRole('button', { name: '重新选择', exact: true }).filter({ visible: true })
			).toBeEnabled();
		}
		expect(errors).toEqual([]);
	});

	test('one save publishes one URL and external IndexedDB writes stay synchronized', async ({
		page,
		context
	}) => {
		await page.addInitScript(() => {
			if (
				localStorage.getItem('chronos:/Chronos:chronos_preferences:wallpaper_mask_enabled') === null
			)
				localStorage.setItem(
					'chronos:/Chronos:chronos_preferences:wallpaper_mask_enabled',
					'false'
				);
		});
		await importTimetable(page);
		await page.goto('/Chronos/wallpaper/preview');
		await choose(page);
		await expect(crop(page).locator('[data-adaptive-tone]').first()).toBeVisible();
		await page.evaluate(() => {
			window.wallpaperCounts = {
				created: [],
				revoked: [],
				published: []
			};
			const create = Object.getOwnPropertyDescriptor(URL, 'createObjectURL')!
				.value as typeof URL.createObjectURL;
			URL.createObjectURL = function (blob) {
				const uri = create.call(this, blob);
				if (blob instanceof Blob && blob.type.startsWith('image/'))
					window.wallpaperCounts.created.push(uri);
				return uri;
			};
			const revoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')!
				.value as typeof URL.revokeObjectURL;
			URL.revokeObjectURL = function (uri) {
				window.wallpaperCounts.revoked.push(uri);
				revoke.call(this, uri);
			};
			const seen = new Set<string>();
			new MutationObserver(() => {
				for (const img of document.querySelectorAll<HTMLImageElement>(
					'[data-shell-wallpaper] img, [data-wallpaper-mask] img'
				)) {
					if (window.wallpaperCounts.created.includes(img.src) && !seen.has(img.src)) {
						seen.add(img.src);
						window.wallpaperCounts.published.push(img.src);
					}
				}
			}).observe(document.body, {
				subtree: true,
				childList: true,
				attributes: true,
				attributeFilter: ['src']
			});
		});
		// Plugin bundles can load through JavaScript Blob URLs during this counting window.
		await page.evaluate(async () => {
			const pluginUrl = URL.createObjectURL(
				new Blob(['export default {}'], { type: 'text/javascript' })
			);
			try {
				await import(pluginUrl);
			} finally {
				URL.revokeObjectURL(pluginUrl);
			}
		});
		await confirm(page).click();
		await expect(crop(page)).toHaveCount(0);
		const previewImage = page.locator('[data-wallpaper-mask] img');
		await expect(previewImage).toBeVisible();
		await expect(
			page.locator('[data-wallpaper-mask] [data-adaptive-tone]').filter({ visible: true }).first()
		).toBeVisible();
		const uri = await previewImage.getAttribute('src');
		const counts = await page.evaluate(() => window.wallpaperCounts);
		expect(counts.created).toEqual([uri]);
		expect(counts.published).toEqual([uri]);
		const other = await context.newPage();
		await other.goto('/Chronos/wallpaper/preview');
		await expect(other.locator('[data-wallpaper-mask] img')).toBeVisible();
		await choose(other);
		await confirm(other).click();
		await expect(crop(other)).toHaveCount(0);
		await expect.poll(() => previewImage.getAttribute('src')).not.toBe(uri);
		await expect
			.poll(() =>
				page.evaluate(() =>
					window.wallpaperCounts.revoked.includes(window.wallpaperCounts.created[0])
				)
			)
			.toBe(true);
		await other
			.getByRole('button', { name: '清除壁纸', exact: true })
			.filter({ visible: true })
			.click();
		await expect(previewImage).toHaveCount(0);
		await expect(page.getByText('选择壁纸后，可在此预览应用效果', { exact: true })).toBeVisible();
		await other.close();
	});
});
