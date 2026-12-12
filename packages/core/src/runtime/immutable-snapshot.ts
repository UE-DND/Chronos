import { cloneDomainValue } from '../domain/clone-domain-value';
import type { DeepReadonly } from '../types/readonly';

/** Own and freeze a JSON-compatible domain snapshot once when accepting it. */
export function immutableSnapshot<T>(value: T): T {
	return cloneDomainValue(value as DeepReadonly<T>, true);
}
