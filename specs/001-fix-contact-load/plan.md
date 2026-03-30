# Implementation Plan: Fix Contact Page Load from People Card

**Branch**: `001-fix-contact-load` | **Date**: 2026-03-26 | **Spec**: [spec.md](./spec.md)

## Summary

The contact detail page intermittently fails to load when navigating from the Ask Vivi home page People card. Root cause: the stale data clearing block in Dashboard.tsx updates `currentContactIdRef.current` prematurely, causing the downstream fetch guard to evaluate as false and suppressing the `fetchContactData` call entirely. The fix removes the premature ref update from the stale data clearing block while preserving all other uncommitted changes (skipContactsResetRef and stale data clearing logic).

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, React (useRef, useCallback, useEffect)
**Storage**: N/A — no storage changes
**Testing**: Manual browser testing
**Target Platform**: Web SPA (browser)
**Project Type**: Web application — single file bug fix
**Performance Goals**: N/A
**Constraints**: Must not regress tab-switching behaviour (same contact ID, different tab path) or the skipContactsResetRef guard logic
**Scale/Scope**: One file: `src/pages/Dashboard.tsx`

## Constitution Check

Constitution is a placeholder template — no active principles to gate against. Proceeding without violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-contact-load/
├── plan.md          ← this file
├── research.md      ← Phase 0 output
├── data-model.md    ← Phase 1 output
└── tasks.md         ← Phase 2 output (/speckit.tasks)
```

### Source Code

```text
src/
└── pages/
    └── Dashboard.tsx   ← single file changed
```

**Structure Decision**: Single-file fix. No new files, no new components, no structural changes.

## Phase 0: Research

See [research.md](./research.md).

## Phase 1: Design

### Root Cause Analysis

The bug is in the route handler effect inside `Dashboard.tsx`. When navigating to a new contact, the following sequence occurs:

**Broken sequence (current uncommitted code):**
```
1. skipContactsResetRef.current = true       ← correct
2. setSelectedMenu("contacts")               ← correct
3. currentContactIdRef.current = id          ← BUG: sets ref to new contact ID too early
4. Clear stale API data + setLoading(true)   ← correct intent
5. ... find contact in list ...
6. Guard: currentContactIdRef.current !== contact.id
   → "123" !== "123" = FALSE                ← fetchContactData NEVER called
   → Loading spinner runs forever
```

**Fixed sequence:**
```
1. skipContactsResetRef.current = true       ← unchanged
2. setSelectedMenu("contacts")               ← unchanged
3. Clear stale API data + setLoading(true)   ← preserved, ref update REMOVED
4. ... find contact in list ...
5. Guard: currentContactIdRef.current !== contact.id
   → null !== "123" = TRUE                  ← fetchContactData IS called
6. fetchContactData sets currentContactIdRef.current = contactId internally
```

### Why `fetchContactData` Manages the Ref

`fetchContactData` (line 3418) unconditionally sets `currentContactIdRef.current = contactId` at its very start (line 3426). All subsequent async guards inside the function (`if (currentContactIdRef.current !== fetchingForContactId)`) rely on this. Updating the ref BEFORE calling `fetchContactData` corrupts the guard and blocks the call.

### Tab-Switch Safety

The guard at line 1178 (`if (currentContactIdRef.current !== contact.id)`) exists to skip redundant fetches when the user switches tabs on the same contact (pathname changes but contact ID stays the same). After the fix:
- First navigation to contact: `currentContactIdRef.current` is null or old ID → guard is TRUE → fetch runs
- Tab switch on same contact: `fetchContactData` already set ref to `contact.id` → guard is FALSE → no redundant fetch

This is correct behaviour, preserved by the fix.

### Change Required

**File**: `src/pages/Dashboard.tsx`
**Location**: Stale data clearing block (~line 1066–1073)

**Remove**: `currentContactIdRef.current = id;` (one line)

**Before**:
```typescript
if (currentContactIdRef.current !== id) {
  currentContactIdRef.current = id;          // ← REMOVE THIS LINE
  setContactApiResponse(null);
  setPersonalityInsightsApiResponse(null);
  setContactApiResponseKeyPersonnel(null);
  setLinkedInPostsApiResponse(null);
  setLoading(true);
}
```

**After**:
```typescript
if (currentContactIdRef.current !== id) {
  setContactApiResponse(null);
  setPersonalityInsightsApiResponse(null);
  setContactApiResponseKeyPersonnel(null);
  setLinkedInPostsApiResponse(null);
  setLoading(true);
}
```

### Also: Commit Existing Uncommitted Changes

The current `git diff` on `Dashboard.tsx` contains the skipContactsResetRef logic and stale data clearing block (minus the one bad line). These must be staged alongside the fix.

## Phases

### Phase 1 — Apply Fix and Commit (single phase)

1. Remove `currentContactIdRef.current = id;` from the stale data clearing block in `Dashboard.tsx`
2. Verify the full diff contains: skipContactsResetRef, stale data clearing (without premature ref update), and no other unintended changes
3. Build and type-check
4. Commit: `[subir] fix contact load from people card`
