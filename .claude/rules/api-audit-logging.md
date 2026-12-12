---
paths:
  - "src/api/**"
  - "src/actions/**"
  - "src/lib/**"
  - "src/shared/api/**"
---

# API layer, audit seam and PHI-safe logging

## `src/api/`

- One file per Orthanc resource (`studies.ts`, `series.ts`, `modalities.ts`, ...) exporting a `<resource>Api` object, with a co-located `.test.ts`. Follow the existing files for new endpoints.
- All requests go through `src/lib/client.ts`; don't call `fetch` from API files or components.
- Don't log from here except through `src/lib/logger.ts`.

## `src/actions/` (audit seam)

Every write is an action that wraps one API call and emits exactly one audit event once the outcome is known (see `deleteStudy.ts`):

1. Build the base with `makeAuditBase(action, resourceType, resourceId)` from `audit-base.ts`, adding `reason` when the user gave one.
2. Call the API. On success emit `{ ...base, outcome: "success" }`.
3. On failure emit `{ ...base, outcome: "failure", errorCode }` (the `OrthancError` status), then rethrow. Callers handle the error.

Action names are dotted (`study.delete`); `resourceType` must be one of the union in `src/lib/audit.ts`. Audit events are only logged locally for now; the ATNA POST is a planned later phase.

## `src/lib/logger.ts`

- The logger keeps only fields on its `ALLOWLIST` and only primitive values; everything else is silently dropped. That allowlist is the PHI boundary.
- Adding a field to `ALLOWLIST` requires confirming the field can never carry PHI (no patient names, IDs, birth dates, accession numbers or free text).
- Tests swap the sink with `__setLoggerSinkForTests` / `__resetLoggerSinkForTests`; production code must not call them.
