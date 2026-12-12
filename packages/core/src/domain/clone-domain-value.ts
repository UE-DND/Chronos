import type { DeepReadonly } from '../types/readonly';

/** Copy JSON-compatible domain values into independently editable (or frozen) records and arrays. */
export function cloneDomainValue<T>(value: DeepReadonly<T>, freeze = false): T {
	if (value === null || typeof value !== 'object') return value as T;
	if (value instanceof Date) return new Date(value.getTime()) as T;
	const copy = Array.isArray(value)
		? value.map((entry: unknown) => cloneDomainValue(entry, freeze))
		: Object.fromEntries(
				Object.entries(value).map(([key, entry]) => [key, cloneDomainValue(entry, freeze)])
			);
	return (freeze ? Object.freeze(copy) : copy) as T;
}
