import { appSessionStorage } from '#lib/storage/storage-namespace.ts';
import type { Timetable } from '@chronos/core';
import { ImportMode } from '#lib/domain/import-mode.ts';

const KEYS = {
	preview: 'chronos:import-preview',
	slot: 'chronos:import-preview-slot',
	mode: 'chronos:import-mode',
	confirmInputs: 'chronos:import-confirm-inputs'
} as const;

interface PreviewSnapshot {
	preview: Timetable;
	slotId: string;
	importMode: ImportMode;
	confirmInputs?: Record<string, unknown>;
}

export interface PreviewPersistence {
	save(snapshot: PreviewSnapshot): void;
	load(): PreviewSnapshot | null;
	clear(): void;
}

export function createSessionPreviewPersistence(
	storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
): PreviewPersistence {
	const store = storage ?? appSessionStorage();
	return {
		save({ preview, slotId, importMode, confirmInputs }) {
			store.setItem(KEYS.preview, JSON.stringify(preview));
			store.setItem(KEYS.slot, slotId);
			store.setItem(KEYS.mode, importMode);
			if (confirmInputs && Object.keys(confirmInputs).length > 0) {
				store.setItem(KEYS.confirmInputs, JSON.stringify(confirmInputs));
			} else {
				store.removeItem(KEYS.confirmInputs);
			}
		},
		load() {
			const raw = store.getItem(KEYS.preview);
			const slotId = store.getItem(KEYS.slot);
			if (!raw || !slotId) return null;
			try {
				const inputs = store.getItem(KEYS.confirmInputs);
				return {
					preview: JSON.parse(raw) as Timetable,
					slotId,
					importMode: (store.getItem(KEYS.mode) as ImportMode | null) ?? ImportMode.AS_NEW,
					confirmInputs: inputs ? (JSON.parse(inputs) as Record<string, unknown>) : undefined
				};
			} catch {
				return null;
			}
		},
		clear() {
			for (const key of Object.values(KEYS)) store.removeItem(key);
		}
	};
}
