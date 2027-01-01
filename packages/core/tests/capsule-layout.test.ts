import { describe, expect, it } from 'vite-plus/test';
import {
	buildSlotGroups,
	locationDisplayLines,
	parseLocationParts,
	placeCapsules,
	type CapsuleCorners,
	type PlacedCourseCapsule,
	type PlacedItem
} from '../src/algorithms/capsule-layout';
import {
	coursePalette,
	COURSE_PALETTE_ENTRIES,
	periodSlotKey,
	type CoursePaletteEntry
} from '../src/index';

const TEST_PALETTE_ENTRIES: CoursePaletteEntry[] = [
	{ background: '#FFEE55', foreground: '#1a1a1a' },
	{ background: '#FFBBCC', foreground: '#1a1a1a' },
	{ background: '#4477CC', foreground: '#fff' },
	{ background: '#9977CC', foreground: '#fff' },
	{ background: '#EE5577', foreground: '#fff' },
	{ background: '#4D5B4C', foreground: '#fff' }
];

describe('slot and location helpers', () => {
	it('buildSlotGroups groups overlapping courses on the same day', () => {
		const groups = buildSlotGroups([
			courseModel('a', 1, 1, 2),
			courseModel('b', 1, 2, 3),
			courseModel('c', 2, 1, 2)
		]);

		expect(groups).toHaveLength(2);
		expect(groups[0]?.courses.map((entry) => entry.course.id)).toEqual(['a', 'b']);
		expect(groups[1]?.courses.map((entry) => entry.course.id)).toEqual(['c']);
	});

	it('parseLocationParts splits campus, building, and room', () => {
		expect(parseLocationParts('两江校区 弘远楼A0213')).toEqual({
			campus: '两江校区',
			building: '弘远楼',
			room: 'A0213'
		});
		expect(parseLocationParts('弘远楼B0216')).toEqual({
			campus: '',
			building: '弘远楼',
			room: 'B0216'
		});
		expect(parseLocationParts('第一教学楼 A101')).toEqual({
			campus: '',
			building: '第一教学楼',
			room: 'A101'
		});
		expect(parseLocationParts('B201')).toEqual({
			campus: '',
			building: '',
			room: 'B201'
		});
		expect(locationDisplayLines('两江校区 弘远楼A0213')).toEqual(['两江校区', '弘远楼', 'A0213']);
		expect(locationDisplayLines('两江校区 弘远楼A0213', { includeCampus: false })).toEqual([
			'弘远楼',
			'A0213'
		]);
	});
});

describe('placeCapsules', () => {
	const visibleDays = [{ dayOfWeek: 1 }, { dayOfWeek: 2 }, { dayOfWeek: 3 }];

	it.each([false, true])(
		'clips visible geometry without changing course data (expanded=%s)',
		(expanded) => {
			const models = [courseModel('a', 1, 9, 10), courseModel('b', 1, 9, 11)];
			const items = placeCapsules({
				courseDisplayModels: models,
				visibleDays,
				displayedPeriodCount: 9,
				columnWidthPx: 110,
				expandedSlotKeys: new Set(expanded ? [periodSlotKey(1, 9, 11)] : [])
			});
			expect(items).toHaveLength(expanded ? 2 : 1);
			for (const item of items) {
				expect(item.geometry.startPeriod).toBe(9);
				expect(item.geometry.endPeriod).toBe(9);
				if (item.kind === 'course')
					expect(item.course.endPeriod).toBe(item.course.id === 'a' ? 10 : 11);
			}
			expect(models.map((model) => model.course.endPeriod)).toEqual([10, 11]);
		}
	);

	it('places a single course with full-column geometry', () => {
		const items = placeCapsules({
			courseDisplayModels: [courseModel('a', 1, 2, 3, { location: '两江校区 弘远楼A0213' })],
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set(),
			layoutMode: 'fixed'
		});

		expect(items).toHaveLength(1);
		const item = items[0]!;
		expect(item.kind).toBe('course');
		if (item.kind !== 'course') return;
		expect(item.geometry).toEqual({
			leftPercent: 0,
			widthPercent: 100 / 3,
			startPeriod: 2,
			endPeriod: 3
		});
		expect(item.locationLines).toEqual(['两江校区', '弘远楼', 'A0213']);
		expect(item.badgeLabel).toBeNull();
		expect(item.colors.background).toBe(coursePalette('a')[0]);
	});

	it('remaps default palette colors when a custom course palette is passed', () => {
		const off = placeCapsules({
			courseDisplayModels: [courseModel('a', 1, 1, 1)],
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set()
		});
		const on = placeCapsules({
			courseDisplayModels: [courseModel('a', 1, 1, 1)],
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set(),
			coursePalette: TEST_PALETTE_ENTRIES
		});
		expect(off[0]?.kind).toBe('course');
		expect(on[0]?.kind).toBe('course');
		if (off[0]?.kind !== 'course' || on[0]?.kind !== 'course') return;
		const slot = COURSE_PALETTE_ENTRIES.findIndex(
			(entry) => entry.background === coursePalette('a')[0]
		);
		expect(off[0].colors.background).toBe(COURSE_PALETTE_ENTRIES[slot]!.background);
		expect(on[0].colors.background).toBe(TEST_PALETTE_ENTRIES[slot]!.background);
		expect(on[0].colors.text).toBe(TEST_PALETTE_ENTRIES[slot]!.foreground);
	});

	it('spreads colliding default-palette courses across unused display colors', () => {
		const models = [
			courseModel('a', 1, 1, 1),
			courseModel('b', 1, 3, 3),
			courseModel('c', 2, 1, 1)
		];
		const items = placeCapsules({
			courseDisplayModels: models,
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set(),
			coursePalette: TEST_PALETTE_ENTRIES
		});
		const backgrounds = items
			.filter((item) => item.kind === 'course')
			.map((item) => (item.kind === 'course' ? item.colors.background : ''));
		expect(backgrounds).toHaveLength(3);
		expect(new Set(backgrounds).size).toBe(3);
		expect(
			backgrounds.every((hex) => TEST_PALETTE_ENTRIES.some((entry) => entry.background === hex))
		).toBe(true);
	});

	it('spreads unique automatic courses across all display colors', () => {
		const models = [
			courseModel('a', 1, 1, 1),
			courseModel('b', 1, 3, 3),
			courseModel('c', 2, 1, 1),
			courseModel('d', 2, 3, 3),
			courseModel('e', 3, 1, 1),
			courseModel('f', 3, 3, 3)
		];
		const items = placeCapsules({
			courseDisplayModels: models,
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set(),
			coursePalette: TEST_PALETTE_ENTRIES
		});
		const backgrounds = items
			.filter((item) => item.kind === 'course')
			.map((item) => (item.kind === 'course' ? item.colors.background : ''));
		expect(new Set(backgrounds)).toEqual(
			new Set(TEST_PALETTE_ENTRIES.map((entry) => entry.background))
		);
	});

	it('keeps a course color stable when the visible week is a subset', () => {
		const all = [
			courseModel('a', 1, 1, 1),
			courseModel('b', 1, 3, 3),
			courseModel('c', 2, 1, 1),
			courseModel('d', 2, 3, 3),
			courseModel('e', 3, 1, 1)
		];
		const paletteCourses = all.map((model) => model.course);
		const full = placeCapsules({
			courseDisplayModels: all,
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set(),
			coursePalette: TEST_PALETTE_ENTRIES,
			paletteCourses
		});
		const week = placeCapsules({
			courseDisplayModels: [courseModel('e', 3, 1, 1)],
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set(),
			coursePalette: TEST_PALETTE_ENTRIES,
			paletteCourses
		});
		const fromFull = full.find((item) => item.kind === 'course' && item.course.name === 'e');
		expect(fromFull?.kind).toBe('course');
		expect(week[0]?.kind).toBe('course');
		if (fromFull?.kind !== 'course' || week[0]?.kind !== 'course') return;
		expect(week[0].colors.background).toBe(fromFull.colors.background);
	});

	it('emits an overlap placeholder until the slot is expanded', () => {
		const models = [courseModel('a', 1, 1, 2), courseModel('b', 1, 2, 3)];
		const key = periodSlotKey(1, 1, 3);

		const collapsed = placeCapsules({
			courseDisplayModels: models,
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set()
		});
		expect(collapsed).toHaveLength(1);
		expect(collapsed[0]).toMatchObject({
			kind: 'overlap-placeholder',
			key,
			count: 2
		});

		const expanded = placeCapsules({
			courseDisplayModels: models,
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: new Set([key])
		});
		expect(expanded).toHaveLength(2);
		expect(expanded.every((item) => item.kind === 'course')).toBe(true);
		if (expanded[0]?.kind !== 'course' || expanded[1]?.kind !== 'course') return;
		expect(expanded[0].geometry.widthPercent).toBeCloseTo(100 / 3 / 2);
		expect(expanded[1].geometry.leftPercent).toBeCloseTo(expanded[0].geometry.widthPercent);
		expect(expanded[0].overlapCount).toBe(2);
	});
});

describe('capsule corner rounding', () => {
	const visibleDays = [{ dayOfWeek: 1 }, { dayOfWeek: 2 }, { dayOfWeek: 3 }];

	const allRounded: CapsuleCorners = {
		topLeft: true,
		topRight: true,
		bottomLeft: true,
		bottomRight: true
	};

	const allSquare: CapsuleCorners = {
		topLeft: false,
		topRight: false,
		bottomLeft: false,
		bottomRight: false
	};

	function findCourse(items: PlacedItem[], id: string): PlacedCourseCapsule {
		const item = items.find((entry) => entry.kind === 'course' && entry.course.id === id);
		expect(item?.kind).toBe('course');
		if (item?.kind !== 'course') throw new Error(`missing course ${id}`);
		return item;
	}

	function place(
		models: ReturnType<typeof courseModel>[],
		expanded = false,
		capsuleCornerStyle: 'rounded' | 'sharp' | 'pill' = 'pill'
	) {
		const slotKeys = new Set<string>();
		if (expanded) {
			for (const group of buildSlotGroups(models)) {
				slotKeys.add(periodSlotKey(group.dayOfWeek, group.startPeriod, group.endPeriod));
			}
		}
		return placeCapsules({
			courseDisplayModels: models,
			visibleDays,
			columnWidthPx: 110,
			expandedSlotKeys: slotKeys,
			capsuleCornerStyle
		});
	}

	it('keeps every corner rounded in rounded style even when adjacent', () => {
		const items = place([courseModel('a', 2, 1, 1), courseModel('b', 2, 2, 2)], false, 'rounded');
		expect(findCourse(items, 'a').corners).toEqual(allRounded);
		expect(findCourse(items, 'b').corners).toEqual(allRounded);
	});

	it('squares every corner in sharp style even for isolated capsule', () => {
		const items = place([courseModel('a', 2, 2, 2)], false, 'sharp');
		expect(findCourse(items, 'a').corners).toEqual(allSquare);
	});

	it('squares the touching corners of vertically adjacent capsules', () => {
		const items = place([courseModel('a', 2, 1, 1), courseModel('b', 2, 2, 2)]);
		expect(findCourse(items, 'a').corners).toEqual({
			topLeft: true,
			topRight: true,
			bottomLeft: false,
			bottomRight: false
		});
		expect(findCourse(items, 'b').corners).toEqual({
			topLeft: false,
			topRight: false,
			bottomLeft: true,
			bottomRight: true
		});
	});

	it('squares the touching corners of horizontally adjacent capsules', () => {
		const items = place([courseModel('a', 1, 1, 1), courseModel('b', 2, 1, 1)]);
		expect(findCourse(items, 'a').corners).toEqual({
			topLeft: true,
			topRight: false,
			bottomLeft: true,
			bottomRight: false
		});
		expect(findCourse(items, 'b').corners).toEqual({
			topLeft: false,
			topRight: true,
			bottomLeft: false,
			bottomRight: true
		});
	});

	it('squares every corner of a fully sandwiched capsule', () => {
		const items = place([
			courseModel('above', 2, 1, 1),
			courseModel('center', 2, 2, 2),
			courseModel('below', 2, 3, 3),
			courseModel('left', 1, 2, 2),
			courseModel('right', 3, 2, 2)
		]);
		expect(findCourse(items, 'center').corners).toEqual({
			topLeft: false,
			topRight: false,
			bottomLeft: false,
			bottomRight: false
		});
	});

	it('squares the side corners of expanded overlap siblings', () => {
		const items = place([courseModel('a', 1, 1, 2), courseModel('b', 1, 2, 3)], true);
		expect(findCourse(items, 'a').corners).toEqual({
			topLeft: true,
			topRight: false,
			bottomLeft: true,
			bottomRight: false
		});
		expect(findCourse(items, 'b').corners).toEqual({
			topLeft: false,
			topRight: true,
			bottomLeft: false,
			bottomRight: true
		});
	});

	it('keeps rounding on the gap side when a row is empty', () => {
		const items = place([courseModel('a', 2, 1, 1), courseModel('c', 2, 3, 3)]);
		expect(findCourse(items, 'a').corners).toEqual(allRounded);
		expect(findCourse(items, 'c').corners).toEqual(allRounded);
	});

	it('squares the side corners of an overlap placeholder next to a course', () => {
		const items = place([
			courseModel('a', 1, 1, 2),
			courseModel('b', 1, 2, 3),
			courseModel('c', 2, 1, 3)
		]);
		const placeholder = items.find((item) => item.kind === 'overlap-placeholder');
		expect(placeholder?.kind).toBe('overlap-placeholder');
		if (placeholder?.kind !== 'overlap-placeholder') return;
		expect(placeholder.corners).toEqual({
			topLeft: true,
			topRight: false,
			bottomLeft: true,
			bottomRight: false
		});
	});

	it('handles adjacent capsules that only partially overlap in period range', () => {
		const items = place([courseModel('a', 1, 1, 2), courseModel('b', 2, 2, 3)]);
		expect(findCourse(items, 'a').corners).toEqual({
			topLeft: true,
			topRight: false,
			bottomLeft: true,
			bottomRight: false
		});
		expect(findCourse(items, 'b').corners).toEqual({
			topLeft: false,
			topRight: true,
			bottomLeft: false,
			bottomRight: true
		});
	});

	it('never treats an expanded subcolumn as a vertical neighbor of the adjacent day', () => {
		const items = place(
			[courseModel('mon-1', 1, 2, 3), courseModel('mon-2', 1, 2, 3), courseModel('tue-1', 2, 1, 1)],
			true
		);
		expect(findCourse(items, 'mon-2').corners.topRight).toBe(true);
		expect(findCourse(items, 'tue-1').corners.bottomLeft).toBe(true);
		expect(findCourse(items, 'tue-1').corners.bottomRight).toBe(true);
	});

	it('squares subcolumn corners against a full-width course above in the same day', () => {
		const items = place(
			[courseModel('above', 1, 1, 1), courseModel('mon-a', 1, 2, 3), courseModel('mon-b', 1, 2, 3)],
			true
		);
		expect(findCourse(items, 'above').corners).toEqual({
			topLeft: true,
			topRight: true,
			bottomLeft: false,
			bottomRight: false
		});
		expect(findCourse(items, 'mon-a').corners).toEqual({
			topLeft: false,
			topRight: false,
			bottomLeft: true,
			bottomRight: false
		});
		expect(findCourse(items, 'mon-b').corners).toEqual({
			topLeft: false,
			topRight: false,
			bottomLeft: false,
			bottomRight: true
		});
	});
});

function courseModel(
	id: string,
	dayOfWeek: number,
	startPeriod: number,
	endPeriod: number,
	options?: { location?: string }
) {
	return {
		course: {
			id,
			name: id,
			teacher: '老师',
			location: options?.location ?? 'A101',
			dayOfWeek,
			startPeriod,
			endPeriod,
			weeks: [1],
			remark: ''
		},
		isInDisplayedWeek: true
	};
}
