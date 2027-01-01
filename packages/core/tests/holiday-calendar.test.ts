import { describe, it, expect } from 'vite-plus/test';
import {
	buildHolidayLookup,
	filterHolidaysInTermRange,
	inferYearsFromAcademicConfig
} from '../src/index';

describe('holiday-calendar engine', () => {
	it('infers years spanning term range', () => {
		const years = inferYearsFromAcademicConfig(
			{
				termStartDate: '2025-09-01',
				startWeek: 1,
				endWeek: 20,
				periodTimes: []
			},
			'2025-09-01'
		);
		expect(years).toEqual([2025, 2026]);
	});

	it('filters holidays within term range', () => {
		const inRange = filterHolidaysInTermRange(
			[
				{ date: '2025-12-31', label: '元旦' },
				{ date: '2026-03-02', label: '测试' },
				{ date: '2027-01-01', label: '太远' }
			],
			{
				termStartDate: '2026-03-02',
				startWeek: 1,
				endWeek: 2,
				periodTimes: []
			},
			'2026-03-04'
		);
		expect(inRange.map((holiday) => holiday.date)).toEqual(['2026-03-02']);
	});

	it('returns owned holiday records from lookups and term filters', () => {
		const original = { date: '2026-03-02', label: 'Original' };
		const lookup = buildHolidayLookup([original]);
		const filtered = filterHolidaysInTermRange(
			[original],
			{ termStartDate: '2026-03-02', startWeek: 1, endWeek: 2, periodTimes: [] },
			'2026-03-02'
		);
		lookup.get(original.date)!.label = 'Lookup edit';
		filtered[0]!.label = 'Filter edit';
		expect(original.label).toBe('Original');
		expect(lookup.get(original.date)!.label).toBe('Lookup edit');
	});
});
