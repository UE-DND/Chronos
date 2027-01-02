import { defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'chronos-timetable',
		domains: ['timetable.uednd.tech'],
		workersDev: false,
		previewUrls: false,
		compatibilityDate: '2026-11-12',
		assets: { htmlHandling: 'none' }
	}
});
