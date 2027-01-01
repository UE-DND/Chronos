import { describe, expect, it } from 'vite-plus/test';
import {
	designTokensToWorkbenchColors,
	validateWorkbenchColors
} from '../src/theme/workbench-colors';

describe('workbench-colors', () => {
	it('validateWorkbenchColors warns on unknown keys and accepts standard keys', () => {
		const result = validateWorkbenchColors({
			'color.on-surface': '#2e333a',
			'color.unknown-custom': '#2288dd'
		});
		expect(result.errors).toEqual([]);
		expect(result.colors['color.on-surface']).toBe('#2e333a');
		expect(result.warnings.some((w) => w.includes('unknown key'))).toBe(true);
	});

	it('validateWorkbenchColors rejects unsafe values', () => {
		const result = validateWorkbenchColors({
			'color.primary': '<script>alert(1)</script>'
		});
		expect(result.errors.length).toBe(1);
		expect(result.colors).toEqual({});
	});

	it('designTokensToWorkbenchColors emits hyphenated workbench keys', () => {
		const colors = designTokensToWorkbenchColors({
			onSurface: '#2e333a',
			surfaceVariant: '#f1f5f9',
			primary: '#2288dd'
		});
		expect(colors).toEqual({
			'color.on-surface': '#2e333a',
			'color.surface-variant': '#f1f5f9',
			'color.primary': '#2288dd'
		});
	});
});
