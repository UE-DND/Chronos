import * as Icons from '#lib/icons/index.ts';
import type { Component } from 'svelte';

/** Host icon registry for shell.bottom-bar.tab, mine.item, and theme shell overrides. */
export const SHELL_ICON_MAP = {
	'calendar-month': Icons.CalendarMonth,
	'calendar-month-fill': Icons.CalendarMonthFill,
	'calendar-clock': Icons.CalendarClock,
	'calendar-clock-fill': Icons.CalendarClockFill,
	'view-week': Icons.ViewWeek,
	'view-week-fill': Icons.ViewWeekFill,
	person: Icons.Person,
	'person-fill': Icons.PersonFill,
	'list-alt': Icons.ListAltFill,
	download: Icons.DownloadFill,
	share: Icons.IosShareFill,
	palette: Icons.PaletteFill,
	'text-fields': Icons.TextFieldsFill,
	vibrate: Icons.MobileVibrateFill,
	wallpaper: Icons.WallpaperFill,
	code: Icons.CodeFill,
	'add-home': Icons.AddHomeFill,
	info: Icons.InfoFill,
	today: Icons.Today,
	'calendar-today': Icons.CalendarTodayFill,
	event: Icons.EventFill,
	history: Icons.History,
	check: Icons.Check,
	close: Icons.Close,
	'content-copy': Icons.ContentCopy,
	delete: Icons.DeleteFill,
	refresh: Icons.Refresh,
	schedule: Icons.ScheduleFill
} as const satisfies Record<string, Component<{ class?: string }>>;
