# Research: Remove "Google" from Upcoming Meeting Toast

**Date**: 2026-03-17
**Feature**: 5159-remove-google-label

## Findings

### Location of "Google Calendar" Text

- **File**: `src/components/askVivi/AskVivi.tsx`
- **Line**: 928
- **Context**: Part of a `loadingMessages` array used for cycling loading text while calendar events are fetched
- **Current value**: `"Checking Google Calendar..."`
- **Proposed value**: `"Checking Calendar..."`

### Scope Verification

- **Other occurrences of "Google" in AskVivi.tsx**: Line 2312 contains a comment `// Alternative: Google Docs Viewer` — unrelated to this feature, out of scope.
- **Other files with "Google Calendar"**: None found in the codebase (searched all `.tsx` and `.ts` files).
- **API/data impact**: The loading message is a static UI string, not sourced from any API. No data model or API changes needed.

## Decisions

| Decision | Rationale | Alternatives Considered |
|----------|-----------|------------------------|
| Change "Checking Google Calendar..." to "Checking Calendar..." | Removes vendor-specific branding while keeping the message meaningful | "Checking your calendar..." (too informal), "Loading calendar..." (inconsistent with other messages in the array) |
| Scope limited to line 928 only | Only occurrence of "Google Calendar" in the codebase; line 2312 is a code comment unrelated to user-facing text | Broader search for "Google" across all files confirmed no other user-facing references |

## NEEDS CLARIFICATION

None — all unknowns resolved.
