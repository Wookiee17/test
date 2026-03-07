# Implementation Plan: Clear Contact Page State on Direct Navigation

**Branch**: `001-clear-contact-state` | **Date**: 2026-03-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-clear-contact-state/spec.md`

## Summary

When navigating to the base contacts route (`/c`), stale contact state from previous interactions (e.g., viewing a contact from meeting attendees) persists and pre-loads a contact. The fix adds an `isMainContactRoute` check in `Dashboard.tsx`'s route handler, mirroring the existing `isMainCompanyRoute` pattern that correctly clears company state on `/a` navigation.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6
**Storage**: N/A (no persistence changes — only in-memory React state)
**Testing**: Manual verification (no automated test framework configured for this codebase)
**Target Platform**: Web (Vite 5 SPA)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (state reset is instantaneous)
**Constraints**: Must follow existing `isMainCompanyRoute` pattern exactly
**Scale/Scope**: Single file change (`Dashboard.tsx`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not configured (template only). No gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-clear-contact-state/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (state variables)
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (affected files)

```text
src/
└── pages/
    └── Dashboard.tsx    # Route handler useEffect (~line 834-1300)
                         # - Line 846: isMainCompanyRoute defined ✓
                         # - Line 878-900: Company state cleared on /a ✓
                         # - MISSING: isMainContactRoute check for /c ← THE FIX
```

**Structure Decision**: No new files or directories needed. This is a single-file bug fix in the existing `Dashboard.tsx` route handler, adding a contact route check that mirrors the company route check.

## Implementation Approach

### What exists (working pattern — company route, lines 846 + 878-900):

1. **Line 846**: `const isMainCompanyRoute = pathLower === "/a" || pathLower === "/companies";`
2. **Lines 878-900**: If `isMainCompanyRoute`, clear all company state variables and return early before the `else if (companyId || isNewCompanyRoute)` block.

### What's missing (the bug):

There is no equivalent `isMainContactRoute` check before the `else if (contactId || isNewContactRoute)` block at line 1009. When a user navigates to `/c`, the code falls into the contact route handler (since `isNewContactRoute` is `false` for bare `/c` and `contactId` is `undefined`), but the contact state variables set from a previous navigation are never cleared.

### The fix:

Add an `isMainContactRoute` check (at ~line 847) and a state-clearing block (inserted before line 1009) that:

1. Detects `pathLower === "/c" || pathLower === "/contacts"`
2. Sets `selectedMenu` to `"contacts"`
3. Clears: `selectedContact`, `selectedContactId`, `selectedContactEmail`, `selectedContactPhone`, `selectedSecondaryItem`
4. Returns early (preventing the contact-fetch logic from executing)

### State variables to clear:

| Variable | Setter | Purpose |
|----------|--------|---------|
| `selectedContact` | `setSelectedContact(null)` | Display name |
| `selectedContactId` | `setSelectedContactId(null)` | Active contact ID |
| `selectedContactEmail` | `setSelectedContactEmail(undefined)` | Contact email |
| `selectedContactPhone` | `setSelectedContactPhone(undefined)` | Contact phone |
| `selectedSecondaryItem` | `setSelectedSecondaryItem(null)` | Secondary panel ID |

## Complexity Tracking

No constitution violations. Single-file, pattern-following fix.
