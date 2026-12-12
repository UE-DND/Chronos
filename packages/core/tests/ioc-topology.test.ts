import { describe, it, expect, vi } from 'vite-plus/test';
import { ChronosEngine } from '../src/runtime/engine';
import { createMockEnv } from '../src/test-utils/create-mock-env';
import { createServiceIdentifier } from '../src/types/services';
import type { ChronosPlugin } from '../src/types/context';

interface ICustomAuthService {
	login(token: string): Promise<boolean>;
}

const ICustomAuthService = createServiceIdentifier<ICustomAuthService>('service:custom-auth');

describe('Single-track plugin activation', () => {
	it('activates plugin immediately via apply and exposes ctx.service', async () => {
		const engine = new ChronosEngine({ env: createMockEnv().env });
		const applyHook = vi.fn((ctx) => {
			expect(() => ctx.service(ICustomAuthService)).toThrow();
		});

		const testPlugin: ChronosPlugin = {
			id: 'immediate-plugin',
			name: 'Immediate',
			version: '1.0.0',
			apply: applyHook
		};

		await engine.loadPlugin(testPlugin);

		expect(engine.isPluginLoaded('immediate-plugin')).toBe(true);
		expect(applyHook).toHaveBeenCalledTimes(1);

		engine.dispose();
	});
});
