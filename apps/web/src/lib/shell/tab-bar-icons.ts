import type { ShellIconDescriptor } from '@chronos/core';
import { isShellIconDescriptor } from '@chronos/core';
import type { Component } from 'svelte';
import { Person, PersonFill, ViewWeek, ViewWeekFill } from '#lib/icons/index.ts';

export type ShellIconMap = Readonly<Record<string, Component<{ class?: string }>>>;

export const CORE_TAB_ICON_MAP = {
	'view-week': ViewWeek,
	'view-week-fill': ViewWeekFill,
	person: Person,
	'person-fill': PersonFill
} as const satisfies ShellIconMap;

export type ResolvedShellIcon =
	| { kind: 'component'; component: Component<{ class?: string }> }
	| {
			kind: 'svg';
			markup: string;
			rotation?: number;
			opacity?: number;
			size?: ShellIconDescriptor['size'];
	  }
	| { kind: 'url'; url: string; size?: ShellIconDescriptor['size'] };

export function extractRegistryIconId(ref: unknown): string | undefined {
	if (typeof ref === 'string') return ref;
	if (isShellIconDescriptor(ref) && ref.type === 'registry' && ref.id) return ref.id;
	return undefined;
}

export function resolveShellIconFromMap(
	ref: unknown,
	iconMap: ShellIconMap
): ResolvedShellIcon | undefined {
	if (ref === undefined || ref === null) {
		return undefined;
	}
	if (typeof ref === 'string' && Object.hasOwn(iconMap, ref)) {
		return { kind: 'component', component: iconMap[ref] };
	}
	if (isShellIconDescriptor(ref)) {
		if (ref.type === 'registry' && ref.id && Object.hasOwn(iconMap, ref.id)) {
			return { kind: 'component', component: iconMap[ref.id] };
		}
		if (ref.type === 'svg' && ref.markup) {
			return {
				kind: 'svg',
				markup: ref.markup,
				rotation: ref.rotation,
				opacity: ref.opacity,
				size: ref.size
			};
		}
		if (ref.type === 'url' && ref.url) {
			return { kind: 'url', url: ref.url, size: ref.size };
		}
	}
	return undefined;
}

export function shellIconSizeClass(size?: ShellIconDescriptor['size']): string {
	return size === 'large' ? 'size-8 sm:size-9' : 'size-[22px] sm:size-6';
}
