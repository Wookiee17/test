# Research: Fix Empty LinkedIn URL in Person Enrichment API

**Feature**: 1881-fix-linkedin-url  
**Date**: 2026-02-14

## Root Cause Analysis

### Finding 1: LinkedIn URL not persisted from meeting API response

- **Decision**: Persist each attendee's LinkedIn URL into `localStorage` immediately after the B32B822F response is parsed in MeetingDetail.
- **Rationale**: The meeting API is the earliest and most authoritative source for attendee LinkedIn URLs. By persisting at parse time, the value is available for all downstream flows (attendee click, tab creation, enrichment call).
- **Alternatives considered**: Passing LinkedIn URL through React props only — rejected because the value is lost on re-renders and tab switches.

### Finding 2: Typo in onRefreshContact handler

- **Decision**: Fix `updatedToUse.linkedin` to `updatedContact.linkedin` at Dashboard.tsx line 8764.
- **Rationale**: `updatedToUse` is an undefined variable. The correct variable is `updatedContact`, which carries the form-submitted LinkedIn URL. This typo silently broke LinkedIn propagation for one of four `onRefreshContact` handler variants.
- **Alternatives considered**: None — this is a straightforward bug fix.

### Finding 3: fetchContactById fallback drops LinkedIn parameter

- **Decision**: Pass `updatedContact?.linkedin` instead of `undefined` as the 4th argument to `fetchContactById` in the MeetingTabWrapper fallback path.
- **Rationale**: When the contact is not found in the contacts list or API cache, the fallback creates a temporary contact object. Without the LinkedIn parameter, the temp contact has an empty LinkedIn field.
- **Alternatives considered**: Relying solely on `localStorage` override in `fetchContactData` — this works but is fragile; passing the value explicitly is more robust.

### Finding 4: TabManager does not resolve localStorage override

- **Decision**: Read `contactLinkedinOverride:{contactId}` from `localStorage` in both `handleContactClick` and `handleTabClick` to compute `effectiveLinkedinUrl`.
- **Rationale**: Tab data may be stale if it was created before the LinkedIn URL was known. Resolving the override at click/switch time ensures the latest value is always used.
- **Alternatives considered**: Updating all tab data reactively when localStorage changes — rejected as over-engineered for this use case.

## LinkedIn URL Priority Resolution Order

When multiple sources provide a LinkedIn URL, the system resolves them in this priority:

1. `contactData.linkedin` — explicitly passed from form or contact object (highest priority)
2. `contactData.linkedin_url` — from API response data
3. `contactData.linkedinUrl` — alternate casing from some code paths
4. `localStorage.getItem("contactLinkedinOverride:{contactId}")` — persisted fallback
5. Empty string (lowest priority)

This order is implemented in `Dashboard.fetchContactData` at line 3261.
