import type { Disposable } from '../types/env';
import type { IconThemeContribution } from '../theme/icon-theme';
import type { HierarchicalSlotRegistry } from './hierarchical-slot-registry';
import { registerNotifyingSlot } from './theme-registry';

export class IconThemeRegistry implements Disposable {
	constructor(
		private slots: HierarchicalSlotRegistry,
		private onIconThemesChanged?: () => void
	) {}

	registerIconTheme = (theme: IconThemeContribution, ownerPluginId?: string): Disposable =>
		registerNotifyingSlot(
			this.slots,
			'theme.icon.definition',
			theme,
			ownerPluginId,
			this.onIconThemesChanged
		);

	getIconTheme = (id: string): IconThemeContribution | undefined =>
		this.slots.getSlotItem('theme.icon.definition', id);

	getIconThemes = (): ReadonlyArray<IconThemeContribution> =>
		this.slots.get('theme.icon.definition');

	dispose(): void {}
}
