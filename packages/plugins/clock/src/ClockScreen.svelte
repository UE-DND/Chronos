<script lang="ts">
	import { formatCompactDate, trackPluginAnalytics } from '@chronos/core';
	import {
		appLocaleToBcp47,
		DateField,
		PluginScreenShell,
		pluginText,
		TimePicker,
		type EdgeBarAction,
		type PluginEdgeActions,
		type ChronosUiView,
		type DateFieldLabels,
		type TimePickerLabels,
		type TimeValue
	} from '@chronos/ui-kit';
	import { fromStore } from 'svelte/store';
	import { onMount } from 'svelte';
	import { CLOCK_ANALYTICS } from './analytics';
	import { combineLocalDateTime, partsFromDate } from './clock';
	import { CLOCK_PLUGIN_ID, CLOCK_STORAGE_KEY } from './constants';
	import { CLOCK_MESSAGES } from './messages';

	interface Props {
		controller: ChronosUiView;
		context: import('@chronos/core').ChronosContext;
		edgeActions?: PluginEdgeActions;
	}

	let { controller, context, edgeActions }: Props = $props();

	const ui = $derived(fromStore(controller.snapshot));
	const locale = $derived(appLocaleToBcp47(ui.current.locale));

	function pt(key: keyof (typeof CLOCK_MESSAGES)['zh-cn'], params?: Record<string, unknown>) {
		void ui.current.slotVersion;
		return pluginText(controller, CLOCK_PLUGIN_ID, CLOCK_MESSAGES, key, params);
	}

	const wallParts = partsFromDate(new Date());
	let draftIso = $state(wallParts.isoDate);
	let draftTime = $state<TimeValue>(wallParts.time);

	onMount(() => {
		const parts = partsFromDate(context.state.now);
		draftIso = parts.isoDate;
		draftTime = parts.time;
	});

	const dateFieldLabels = $derived<DateFieldLabels>({
		placeholder: pt('screen.field.date.placeholder'),
		today: pt('screen.field.date.today'),
		clear: pt('screen.field.date.clear'),
		confirm: pt('screen.field.date.confirm'),
		triggerEmpty: (label) => pt('screen.field.date.triggerEmpty', { label }),
		triggerLabeled: (label, display) => pt('screen.field.date.triggerLabeled', { label, display })
	});

	const timePickerLabels = $derived<TimePickerLabels>({
		placeholder: pt('screen.field.time'),
		hour: pt('screen.field.time.hour'),
		minute: pt('screen.field.time.minute'),
		cancel: pt('screen.field.time.cancel'),
		confirm: pt('screen.field.date.confirm'),
		triggerEmpty: (label) => pt('screen.field.date.triggerEmpty', { label }),
		triggerLabeled: (label, display) => pt('screen.field.date.triggerLabeled', { label, display }),
		columnAria: (label, column) => pt('screen.field.time.columnAria', { label, column })
	});

	const frozen = $derived(ui.current.clockFrozen);
	const effectiveNow = $derived(ui.current.now);
	const headerDate = $derived(formatCompactDate(partsFromDate(effectiveNow).isoDate));
	const headerTime = $derived(
		effectiveNow.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
	);
	const statusSubtitle = $derived(
		frozen ? pt('screen.status.subtitle.frozen') : pt('screen.status.subtitle.system')
	);

	const draftInstant = $derived(combineLocalDateTime(draftIso, draftTime));
	const canApply = $derived(
		draftInstant != null && draftInstant.getTime() !== effectiveNow.getTime()
	);
	const actions = $derived<EdgeBarAction[]>([
		{
			id: 'reset',
			label: pt('screen.action.reset'),
			icon: 'refresh',
			variant: 'outlined',
			disabled: !frozen,
			onClick: onReset
		},
		{
			id: 'apply',
			label: pt('screen.action.apply'),
			icon: 'check',
			disabled: !canApply,
			onClick: onApply
		}
	]);

	async function onApply() {
		const next = combineLocalDateTime(draftIso, draftTime);
		if (!next) {
			context.actions.notify(pt('screen.notify.invalid'), 'warn');
			return;
		}
		await context.storage.set(CLOCK_STORAGE_KEY, next.getTime());
		context.clock?.set(next);
		trackPluginAnalytics(context, CLOCK_ANALYTICS.apply);
		context.actions.notify(pt('screen.notify.applied'), 'info');
	}

	async function onReset() {
		await context.storage.delete(CLOCK_STORAGE_KEY);
		context.clock?.set(null);
		const parts = partsFromDate(context.state.now);
		draftIso = parts.isoDate;
		draftTime = parts.time;
		trackPluginAnalytics(context, CLOCK_ANALYTICS.reset);
		context.actions.notify(pt('screen.notify.reset'), 'info');
	}
</script>

<PluginScreenShell {edgeActions} {actions}>
	{#snippet header()}
		<p class="text-headline-small text-on-surface tabular-nums">
			{headerDate}
			<span class="text-on-surface-variant">·</span>
			{headerTime}
		</p>
		<p class="text-body-medium mt-1 text-on-surface-variant">{statusSubtitle}</p>
	{/snippet}

	<section class="ui-section-surface ui-section-surface--comfortable">
		<div class="ui-section-stack">
			<DateField
				historyPort={controller.overlayHistoryPort}
				label={pt('screen.field.date')}
				bind:value={draftIso}
				required
				variant="section"
				labels={dateFieldLabels}
				{locale}
			/>

			<TimePicker
				label={pt('screen.field.time')}
				bind:value={draftTime}
				variant="section"
				labels={timePickerLabels}
				sheetDragDismissAria={pt('screen.field.time.sheetDragDismiss')}
				idPrefix="clock-time"
				historyPort={controller.overlayHistoryPort}
			/>
		</div>
	</section>
</PluginScreenShell>
