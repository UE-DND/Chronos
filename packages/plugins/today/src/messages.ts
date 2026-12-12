import type { PluginMessageCatalog } from '@chronos/core';

export const TODAY_MESSAGES = {
	'zh-cn': {
		'plugin.name': '今日',
		'plugin.description': '快速查看当天课程',
		'tab.label': '今日',
		'screen.title': '今日',
		'screen.week': '第 {week} 周',
		'screen.scope.active': '当前课表',
		'screen.scope.all': '全部课表',
		'screen.summary.count': '共 {count} 节课',
		'screen.empty.noTimetable': '请先选择或创建课表',
		'screen.empty.noCourses': '今天没有课',
		'screen.loading': '正在加载课程…',
		'screen.queryFailed': '课程加载失败，请重试',
		'screen.stale': '下方显示上次加载的课程，可能不是最新结果。',
		'screen.retry': '重试',
		'screen.scope.saveFailed': '范围未能保存，本次选择仍可使用',
		'screen.status.current': '上课中',
		'screen.status.preparing': '准备上课',
		'screen.course.timetable': '{name}',
		'screen.course.periodSingle': '第 {n} 节',
		'screen.course.periodRange': '第 {start}-{end} 节',
		'config.scope.title': '范围'
	},
	en: {
		'plugin.name': 'Today',
		'plugin.description': "Quickly view today's courses",
		'tab.label': 'Today',
		'screen.title': 'Today',
		'screen.week': 'Week {week}',
		'screen.scope.active': 'Current timetable',
		'screen.scope.all': 'All timetables',
		'screen.summary.count': '{count} course(s) today',
		'screen.empty.noTimetable': 'Select or create a timetable first',
		'screen.empty.noCourses': 'No classes today',
		'screen.loading': 'Loading courses…',
		'screen.queryFailed': 'Could not load courses. Try again.',
		'screen.stale':
			'The last successful courses are shown below and may differ from the current date or scope.',
		'screen.retry': 'Retry',
		'screen.scope.saveFailed':
			'The scope could not be saved. Your selection still applies for now.',
		'screen.status.current': 'Now',
		'screen.status.preparing': 'Get ready',
		'screen.course.timetable': '{name}',
		'screen.course.periodSingle': 'Period {n}',
		'screen.course.periodRange': 'Periods {start}–{end}',
		'config.scope.title': 'Scope'
	}
} satisfies PluginMessageCatalog;
