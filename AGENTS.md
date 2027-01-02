# Chronos

Chronos is a microkernel, plugin-driven timetable PWA and mobile app built with TypeScript, Svelte 5 (Runes), SvelteKit 3, Tailwind CSS 4, Capacitor 8 and Vite+ (`vp`, Node `26.15.1`, pnpm `12.31.0`). `packages/core` owns platform-independent domain models, scheduling algorithms, `ChronosEngine`, `ScopedContext` and slot/port contracts, while `packages/ui-kit` owns shared Svelte components, `ReactiveChronosController` and `ChronosMountable` containers. `apps/web` (`#lib/`, Dexie `ChronosDB`, Service Worker/PWA and `/api/plugins/[pluginId]/[...action]`) and `apps/mobile` (Capacitor shell, native updater and `CapacitorHttpSession`) implement host adapters (`$chronos-platform-adapter`). `packages/plugins/*` holds official plugins (`defineChronosPlugin`), `packages/codec-kit` provides shared codecs, and `scripts/` handles plugin builds, boundary checks and release tooling.

## Architecture, plugin and stability contracts

- Enforce workspace boundaries checked by `scripts/architecture/check-boundaries.ts`: keep `packages/core` pure (no `svelte`, `$app`, `$env`, `@capacitor/*` or DOM global reads/mutations), keep `packages/ui-kit` independent of hosts and business plugins, keep plugins isolated from host internals and other plugins, and never pull `@capacitor/*` into pure-Web builds.
- Keep `ChronosEngine` snapshots read-only and mutate timetables through semantic actions (`ctx.actions` / engine methods) rather than overwriting lists from UI drafts. Return `null` from storage queries only for missing records; propagate DB, deserialization and mapping failures upward.
- Gate plugin networking through `IPluginHttpService` (`allowedDomains` intersection, excluding public suffixes) and `/api/plugins/[pluginId]/[...action]` (`PluginDispatcher`, host version/profile header checks and per-process `PluginRateLimiter`). In `apps/mobile`, keep `CapacitorHttpSession` disabling auto-redirects and checking HTTPS, allowed domains and credential stripping across hops, preserve `org.uednd.chronos` signing/WebView `>= 116` guards (`apps/mobile/capacitor.config.ts`), and pass only public Firebase config (`PUBLIC_FIREBASE_*` / `google-services.json`).
- Assemble distributions via `apps/web/config/distributions.toml`, `deploy-targets.ts` and `apps/web/scripts/run-host.ts`. Treat `dist/plugin-market/`, `apps/web/static/official-plugins/`, `*.generated.*` and `apps/web/static/licenses/third-party.json` as generated artifacts; never edit or reformat built plugin `.js` bundles (manifest SHA-256 verification).
- Preserve backward compatibility for Dexie (`ChronosDB`), path-scoped storage namespaces (`createStorageNamespace`), plugin KV/binary formats, share-link and plugin manifest wire formats, and native update/deep-link protocols unless a breaking change is explicitly authorized.

## Svelte, TypeScript and localization

- Target strict TypeScript (`tsconfig.json`: `strict: true`, `checkJs: true`), include explicit file extensions on `#lib/*` imports in `apps/web`, and follow root `vite.config.ts` `fmt` (tabs, single quotes, no trailing commas, `printWidth: 100`, Tailwind sorting) and `lint` (`typeAware`, `typeCheck`, no floating/misused promises, `eqeqeq` or `debugger`).
- Write Svelte 5 Runes (`runes: true`). For behavior, framework or architecture changes, follow `.agents/skills/tobelazy/SKILL.md` (and `.agents/docs/adr/README.md` / `CONTRIBUTING.md` for deeper guidance), and validate Svelte logic changes with `svelte-autofixer` (Svelte MCP or `vpx @sveltejs/mcp`).
- Keep `zh-cn` and `en` in sync. Route host UI copy through `hostT` and `apps/web/src/lib/i18n/host-messages/{zh-cn,en}.ts` (`HOST_MESSAGES`), and plugin copy through `t` / `pluginText` in each plugin's `I18nCatalog`; do not edit generated `apps/web/src/lib/paraglide` files.

## Code discipline and testing

- **Minimal design**: Reuse `packages/core`, `packages/codec-kit` and `packages/ui-kit`; avoid speculative abstractions, single-impl interfaces/factories, pass-through wrappers/re-exports and redundant clones of read-only snapshots. Delete dead exports, props and state when refactoring.
- **Boundary-only defense**: Trust `strict: true` and validated entry boundaries—skip repeated internal `typeof`/empty-string/normalization checks. Isolate genuine Web/PWA/Capacitor differences behind `$chronos-platform-adapter` instead of scattering `typeof window`/`document` or legacy-browser guards.
- **Fail fast**: Narrow `try/catch` to expected cases (missing records, explicit offline/abort) and propagate unexpected errors as `Error` subclasses with `cause` instead of returning fabricated defaults.
- **High-value tests**: Test domain algorithms, codecs, plugin isolation/security, storage namespaces, state transitions and real regressions. Skip mirror tests, weak assertions (`toBeDefined`/`not.toBeNull`), language/lookup/wrapper tests and call-count/logger spies. Never add `__*TestUtils` or test-only exports; name tests for expected behavior, not old bugs.

## Validation

Run commands from the repository root with Vite+ (`vp` / `vpx`, Node `26.15.1`); never invoke `pnpm`, `npm`, `yarn` or `npx` directly. Run `vp install` after cloning, switching branches or pulling dependency changes, and copy `.env.example` to `apps/web/.env.local` for local env overrides. Always use `vp run <task>` rather than bare `vp dev` / `vp build` so plugin and profile artifacts stay prepared.

```bash
vp run check
vp run test
```

Run scoped tests during development (`vp test <file>` at root or `vp run test:web -- <file>` for Web-hosted suites) and `vp run test` (`build:official-plugins` + workspace Vitest) at completion. For changes affecting plugins, host assembly, PWA/offline updates, adapters or native code, also run the affected verification tasks:

```bash
vp run verify:official-plugins
vp run build          # or build:cloudflare / build:pages / build:mobile / mobile:build
vp run test:browser   # Playwright PWA regression (run `vp exec playwright install chromium` once)
```

For plugin mount-boundary or KV/BroadcastChannel storage changes, run `vpx packages/ui-kit/tests/browser/verify-mountable.ts` and `vpx scripts/verify-plugin-storage.ts`. For `apps/mobile/` native changes, also verify `./gradlew --no-daemon --build-cache :app:testDebugUnitTest :app:assembleDebug` in `apps/mobile/android/` (and unsigned iOS `xcodebuild` when touching shared or iOS paths). Docs-only changes may skip tests with a note (`vp fmt --check <files>` and `git diff --check`). After further edits, failures or new evidence, rerun affected checks only. Fix regressions introduced by the change and report unrelated failures or remaining limitations.

## Workflow and Git

- Implement and validate without waiting for plan approval. Decide reversible details independently. Ask only when ambiguity materially affects acceptance or a decision about data loss, external protocol breaks or new dependencies lacks authorization. Continue independent work while waiting. Report authorized breaking changes.
- Commit or push only on explicit request. Give each commit one logical change and a Gitmoji title of the form `<emoji> <concise Chinese summary>` (no `feat:`/`fix:` prefix). Gitmoji is optional for PR titles.
- Prefer stacked PRs for dependent, independently reviewable changes. Keep each stack in one repository. Target `master` trunk with the first PR and the preceding branch with each subsequent PR. Open separate PRs against `master` for unrelated changes, using `.github/pull_request_template.md` (omitting the release-notes section for non-release PRs).
