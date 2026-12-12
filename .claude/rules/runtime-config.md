---
paths:
  - "src/config/**"
  - "public/config.js"
  - "src/main.tsx"
---

# Runtime config and deployment modes

- `public/config.js` sets `window.__OE3_CONFIG__`; `src/config/runtime.ts` validates it with a Zod schema once at boot (`loadConfig()`), and code reads it with `getConfig()`. Fields: `orthancUrl`, `authMode`, optional `fhir` (`iss`, `clientId`, `scope`), `features`, optional `branding`, optional `frameAncestors`.
- `public/config.js` is a dev placeholder. The deployment target (standalone container entrypoint, reverse proxy or Orthanc plugin mount) replaces it, so never put production values there.
- Changing the schema is a breaking change for every deployment's injected config. Keep new fields optional or defaulted.

| `authMode` | Meaning |
|---|---|
| `"none"` | No auth, direct Orthanc access (dev default) |
| `"basic"` | HTTP Basic auth |
| `"oidc"` | OIDC/OAuth2, tested against the Azure DICOM emulator via the `oauth` compose profile |
| `"smart"` | SMART-on-FHIR launch (see `docs/smart-on-fhir-integration.md`) |
