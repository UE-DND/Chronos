import type { Disposable } from '../types/env';
import type { ThemeContribution } from '../types/contributions';
import type { ChronosSlotMap } from '../types/slots';
import type { HierarchicalSlotRegistry } from './hierarchical-slot-registry';

export function registerNotifyingSlot<K extends keyof ChronosSlotMap>(
	slots: HierarchicalSlotRegistry,
	slotName: K,
	item: ChronosSlotMap[K] & { id: string },
	ownerPluginId: string | undefined,
	onChanged?: () => void
): Disposable {
	const handle = slots.register(slotName, item, ownerPluginId);
	onChanged?.();
	return {
		dispose: () => {
			handle.dispose();
			onChanged?.();
		}
	};
}

export class ThemeRegistry implements Disposable {
	constructor(
		private slots: HierarchicalSlotRegistry,
		private onThemesChanged?: () => void
	) {}

	registerTheme = (theme: ThemeContribution, ownerPluginId?: string): Disposable =>
		registerNotifyingSlot(
			this.slots,
			'theme.definition',
			theme,
			ownerPluginId,
			this.onThemesChanged
		);

	getTheme = (id: string | null): ThemeContribution | undefined =>
		id ? this.slots.getSlotItem('theme.definition', id) : undefined;

	getThemes = (): ReadonlyArray<ThemeContribution> => this.slots.get('theme.definition');

	isSelectable(id: string | null): boolean {
		const theme = this.getTheme(id);
		return !!theme && !(typeof theme.disabled === 'function' ? theme.disabled() : theme.disabled);
	}

	dispose(): void {}
}
