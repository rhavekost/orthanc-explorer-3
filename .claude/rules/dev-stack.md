---
paths:
  - "docker-compose.dev.yml"
  - "docker/**"
  - "scripts/**"
  - "e2e/**"
  - "playwright.smoke.config.ts"
  - "test-data/**"
---

# Local Docker stack and smoke tests

| Service | Host ports | Notes |
|---|---|---|
| `postgres` | none | One instance, two databases: `orthanc` (Orthanc index) and `dicom_emulator` (created by `docker/postgres-init.sh` on first start). Credentials `dev`/`dev`, dev only. |
| `orthanc` | 8042 HTTP, 4242 DICOM | `orthancteam/orthanc:latest-full`, DICOMweb + PostgreSQL index, auth off, CORS open for the dev server. |
| `azure-emulator` | 8080 | `rhavekost/azure-dicom-service-emulator:latest`, pinned to `linux/amd64`. |
| `dicom-peer` | 8043 HTTP, 4243 DICOM | Second Orthanc (SQLite, AET `PEER`) for C-ECHO / C-STORE / C-MOVE tests; reachable as `dicom-peer:4242` inside the compose network. |
| `modality-seeder` | none | Runs on every `up` and `PUT`s the `PEER` modality. Orthanc runs with `DICOM_MODALITIES_IN_DATABASE=true`, which only imports static modality config into an empty DB, so the env-var approach breaks on an existing `pgdata` volume; the idempotent PUT works on both. |
| `seeder` | none | Profile `seed`. Uploads `test-data/sample.dcm`, which is gitignored: download it first (see `test-data/README.md`). |
| `oauth-plugin` | none | Profile `oauth`, for `authMode: "oidc"` / `"smart"` only. Known TODO: its bundled `orthanc.json` has an example server with an empty `ClientId` that fails validation on startup, so it needs an override config before it works. |

## Smoke tests

- `scripts/smoke.sh` (`npm run test:smoke`) brings the stack up, seeds, starts `npm run dev` and runs the Playwright suite; `--tests-only` assumes all of that is already running.
- Specs in `e2e/smoke/` are numbered `01-` to `07-`, share live state and run sequentially with one worker. Keep new specs ordered and don't rely on isolation.
- Only anonymized, redistributable fixtures belong in `test-data/`. No real PHI.
