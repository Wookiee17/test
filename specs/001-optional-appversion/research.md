# Research: Optional appVersion Query Parameter

**Branch**: `001-optional-appversion` | **Date**: 2026-04-10

---

## Decision 1: Current State of appVersion in Frontend

**Decision**: `appVersion` is NOT currently appended to any API calls. This feature ADDS it.

**Findings**:
- `src/version.ts` exports `appVersion.version` (e.g., `1.3.14-development`, `1.3.14-production`)
- No existing API file (`src/api/`, `src/services/`) imports or uses `appVersion` in URL construction
- Some endpoint IDs from the spec exist in the codebase; others don't yet

**Alternatives considered**: Assumed removal of hardcoded value — ruled out; no hardcoded value exists.

---

## Decision 2: When to Pass appVersion

**Decision**: Pass `appVersion` on every API call, regardless of environment (development, staging, production).

**Rationale**: User explicitly confirmed: "pass it every time not only in production." This ensures consistent telemetry and server-side version tracking across all environments.

**Alternatives considered**: Production-only — rejected by user.

---

## Decision 3: Which Part of version.ts to Use

**Decision**: Use `appVersion.version` from `src/version.ts` directly.

**Current value**: `` `1.3.14-${environment}` `` (e.g., `1.3.14-development`, `1.3.14-production`)

**Rationale**: This is the canonical version string already used for version display and version checking. No transformation needed — pass the full string as-is.

**Alternatives considered**: Stripping environment suffix (e.g., just `1.3.14`) — not needed; server accepts any version string.

---

## Decision 4: Centralized vs Per-Endpoint Implementation

**Decision**: Add a shared utility helper `getAppVersion()` in `src/lib/utils.ts`, then add `?appVersion=...` (or `&appVersion=...`) at each of the 27 call sites.

**Rationale**:
- There is no single centralized fetch wrapper to hook into (each API file/component builds its own `fetch()` call)
- A utility function avoids repeating the import boilerplate at every call site
- Per-call-site update is necessary but manageable (27 locations across ~10 files)

**Alternatives considered**:
- Monkey-patching `fetch` globally — too invasive, risks unintended side effects
- Adding to HTTP headers — `appVersion` is specified as a query parameter, not a header

---

## Decision 5: Endpoint ID Mapping (Found vs. Not Found)

**Findings** — Endpoint IDs found in codebase:

| Endpoint ID | File | Status |
|-------------|------|--------|
| 29E47320 | src/pages/Dashboard.tsx:2464 | EXISTS — add appVersion |
| 8D1FD405 | Multiple component files | EXISTS — add appVersion |
| 1A2B3C4D | src/components/contact/cards/ContactWorkCard.tsx:60 | EXISTS — add appVersion |
| ET1A2B3C | src/lib/utils.ts (API_ENDPOINTS) + email template components | EXISTS — add appVersion |
| ET4D5E6F | src/lib/utils.ts (API_ENDPOINTS) + email template components | EXISTS — add appVersion |
| ETV2B3C4 | src/lib/utils.ts (API_ENDPOINTS) + email template components | EXISTS — add appVersion |
| ET5E6F7G | src/lib/utils.ts (API_ENDPOINTS) + email template components | EXISTS — add appVersion |
| F6G7H8I9 | src/api/promptsApi.ts:5 (CREATE) | EXISTS — add appVersion |
| J0K1L2M3 | src/api/promptsApi.ts:9 (DELETE) | EXISTS — add appVersion |
| DDD97359 | src/components/meetings/SuccessStoriesCard.tsx:321 | EXISTS — add appVersion |
| 87DA9B36 | src/components/meetings/SoundBitesCard.tsx:153 | EXISTS — add appVersion |

**Not yet in frontend** (require call site creation or are in undiscovered files):
1DD34893, 374EAE39, 43523E35, D084B87D, B16D1E38, DET4D5E6, DET5E6F7, I9J0K1L2, K1L2M3N4, PLIVE1A2, PORG1A2, L2M3N4O5, O5P6Q7R8, P6Q7R8S9, EE619E3E, 0B743D99

**Decision**: For found endpoints — add `appVersion` param. For not-found endpoints — locate their call sites via targeted search during implementation; some may exist in files not yet discovered or may need to be added to `promptsApi.ts` / new API files.
