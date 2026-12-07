<script lang="ts">
	import { hostT } from '#lib/i18n/host-i18n.svelte.ts';
	import type { BackFallback } from '#lib/navigation/index.ts';
	import LegalDocumentScreen from '#lib/components/legal/LegalDocumentScreen.svelte';
	import { onboardingController } from '#lib/client/onboarding.svelte.ts';

	const backFallback = $derived<BackFallback>(
		onboardingController.state.open ? { kind: 'shell' } : { kind: 'route', href: '/about' }
	);
</script>

<LegalDocumentScreen
	title={hostT('route.privacy')}
	{backFallback}
	documentPath="/legal/privacy-policy.md"
/>
