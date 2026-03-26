# Tasks: Fix Contact Page Load from People Card

**Branch**: `001-fix-contact-load`
**Date**: 2026-03-26
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

---

## Phase 1 — Apply Fix and Commit

### TASK-001 · [x] Apply one-line bug fix in Dashboard.tsx

**File**: `src/pages/Dashboard.tsx`
**Type**: Bug Fix
**Dependencies**: None

Remove the premature `currentContactIdRef.current = id;` line from the stale data clearing block.

**Location**: Inside the `else if (contactId || isNewContactRoute)` branch, in the block:
```typescript
if (currentContactIdRef.current !== id) {
```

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

**Acceptance**: `fetchContactData` is now always called when navigating to a contact from the People card.

---

### TASK-002 · [x] Type-check and build

**Type**: Verification
**Dependencies**: TASK-001

Run:
```bash
npx tsc --noEmit
npm run build
```

Both must complete without new errors.

---

### TASK-003 · [x] Commit all changes

**Type**: Git
**Dependencies**: TASK-002

Stage and commit:
- `src/pages/Dashboard.tsx` (includes the bug fix + all pre-existing uncommitted changes: skipContactsResetRef, stale data clearing block)
- `specs/001-fix-contact-load/` (spec, plan, research, tasks)

Commit message: `[subir] fix contact load from people card`
