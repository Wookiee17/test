# Research: Fix Enrich Error Messages by Status Code

**Date**: 2026-03-13
**Status**: Complete — no unknowns to resolve

## Findings

### Decision: Differentiate 404 vs 400 toast messages

- **Decision**: Change the 404/G010 toast title to "No Data Found" and description to "No data found for this account." Keep 400/G009 toast unchanged.
- **Rationale**: HTTP 404 means "not found" — no enrichment data exists for this account. HTTP 400 means "bad request" — the LinkedIn URL or email is malformed/invalid. These are semantically different errors and should communicate different messages to users.
- **Alternatives considered**:
  - Keep same message for both (rejected: misleads users into thinking their LinkedIn URL is wrong when data simply doesn't exist)
  - Show no toast for 404 (rejected: users need feedback about why enrichment data isn't loading)
  - Use a warning variant instead of destructive for 404 (rejected: out of scope — can be a follow-up improvement)

### Affected Code Location

- **File**: `src/pages/Dashboard.tsx`
- **Function**: `fetchContactData`
- **G009 handler (400)**: Lines ~3548-3564 — no changes needed
- **G010 handler (404)**: Lines ~3579-3603 — toast title and description strings need updating
- **ContactTabularView.tsx**: Has an enrichment function but it is not actively called — no changes needed
