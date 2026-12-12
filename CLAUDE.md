# Orthanc Explorer 3

React 18 + Vite SPA (no SSR) in front of an Orthanc DICOM server: typed API layer, audit seam on every write, PHI-safe logging, runtime deployment-mode config, global health tracking. Library versions are in `package.json`.

When an instruction here conflicts with the existing code or passing tests, the code and tests win; say which instruction looks stale.

<!-- Reworked 2026-12-12 with the rework-claude-md skill. Path-specific guidance lives in .claude/rules/. -->

## Commands

Use npm. `package-lock.json` is the maintained lockfile; `bun.lock` / `bun.lockb` are leftovers from the Lovable scaffold and are not updated when dependencies change.

| Task                               | Command                                                                                                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install                            | `npm install`                                                                                                                                              |
| Dev server (http://localhost:5173) | `npm run dev`                                                                                                                                              |
| Unit tests (Vitest, jsdom)         | `npm run test`                                                                                                                                             |
| One test file                      | `npx vitest run src/lib/audit.test.ts`                                                                                                                     |
| Lint                               | `npm run lint`                                                                                                                                             |
| Typecheck                          | `npx tsc --noEmit -p tsconfig.app.json`                                                                                                                    |
| Production build                   | `npm run build` (`npm run build:dev` for a development-mode build)                                                                                         |
| Start the local Docker stack       | `docker compose -f docker-compose.dev.yml up -d`                                                                                                           |
| Seed sample DICOM (stack running)  | `docker compose -f docker-compose.dev.yml --profile seed up seeder` (needs the gitignored `test-data/sample.dcm`; download steps in `test-data/README.md`) |
| Playwright smoke suite             | `npm run test:smoke` (starts stack + dev server; `npm run test:smoke:tests-only` if both are up; `npm run playwright:install` once)                        |

Typecheck with `-p tsconfig.app.json`. Plain `npx tsc --noEmit` checks nothing, because the root `tsconfig.json` is `"files": []` plus project references, so it exits 0 in a fraction of a second. As of 2026-12-12 the real app typecheck reports 14 errors on `main` (strict mode is off); don't add new ones.

Before calling work done: `npm run lint` (0 errors; warnings exist), `npm run test`, and the app typecheck.

## Architecture

- `src/main.tsx` calls `loadConfig()` before mounting React and renders a static error screen if config fails.
- Routes are declared in `src/App.tsx`. Route pages live in `src/features/<domain>/pages/`; `src/app/` holds layout and providers (auth, errors, tasks). `src/pages/` only has the `NotFound.tsx` that `App.tsx` uses (`src/app/router/NotFound.tsx` is an unused duplicate).
- `src/api/` wraps Orthanc REST, one file per resource with a co-located test. All HTTP goes through `src/lib/client.ts`.
- `src/actions/` is the audit seam: every write (delete, send, anonymize, modify, upload, modality changes) is an action that calls the API and emits an audit event. Feature code calls actions for writes, never `src/api/` write methods directly.
- `src/lib/` holds cross-cutting singletons: `client`, `health`, `logger`, `audit`, `errors`, `correlation`, Cornerstone setup.
- `src/features/<domain>/` holds UI, hooks and stores per domain (studies, series, instances, viewer, upload, activity, audit, settings, servers, tasks). `src/store/` has the global Zustand stores; server state uses TanStack Query.
- `src/shared/` holds cross-feature API adapters, components, hooks and types. `src/components/ui/` is shadcn/ui output.
- `src/config/runtime.ts` validates `window.__OE3_CONFIG__` (set by `public/config.js`) with Zod; `src/config/features.ts` holds feature flags.

## Conventions

- Import from `src/` with the `@/` alias.
- Tests sit next to source: `foo.ts` gets `foo.test.ts`. Vitest only collects `src/**/*.{test,spec}.{ts,tsx}`; Playwright smoke specs live in `e2e/smoke/`. `jest-axe`'s `toHaveNoViolations` is registered globally for accessibility assertions.
- Don't use `console.*` in source; log through `src/lib/logger.ts`, which drops any field not on its allowlist so PHI can't reach logs.
- No real PHI anywhere in the repo or the dev stack. Use the fixtures in `test-data/`.

## Gotchas

- `public/config.js` is a dev placeholder that the deployment target replaces. Don't put production values in it.
- In dev, `orthancUrl` is `/orthanc-proxy`, which `vite.config.ts` proxies to `http://localhost:8042`, so the browser never makes a cross-origin call.
- PRs from `feat/ui-v2*` or `refactor/ui-v2*` branches fail CI (`.github/workflows/guard-no-api-edits.yml`) if they touch `src/api/`, `src/lib/client.ts`, `src/lib/audit.ts`, `src/config/runtime.ts` or `public/config.js`.
- Dev stack credentials (`dev`/`dev`) in `docker-compose.dev.yml` are for local use only.
- Design and implementation plans are in `docs/plans/` (dated filenames).
