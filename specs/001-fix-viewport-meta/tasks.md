# Tasks: Fix Viewport Meta Tag — Remove Zoom Restrictions

**Input**: Design documents from `/specs/001-fix-viewport-meta/`
**Prerequisites**: plan.md ✅, spec.md ✅

## Phase 1: Remove Zoom-Blocking Directives (P1) 🎯 MVP

**Goal**: Mobile users can pinch-zoom; accessibility audit passes.

**Independent Test**: Open app on mobile emulator → attempt pinch-zoom → zoom works.

### Implementation

- [x] T001 [US1] In `index.html` line 5: remove `maximum-scale=1.0, user-scalable=no,` from the `content` attribute of `<meta name="viewport">`
  - **Before**: `content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no"`
  - **After**: `content="width=device-width, initial-scale=1.0, shrink-to-fit=no"`

**Checkpoint**: Viewport meta no longer contains `maximum-scale` or `user-scalable`.

---

## Phase 2: Verify (P1)

- [x] T002 [US1] Inspect viewport meta tag in browser DevTools — confirm no `maximum-scale` or `user-scalable`
- [x] T003 [US3] Verify desktop layout renders normally at 100% zoom
- [x] T004 Confirm no TS/build errors (index.html change is non-breaking)

---

## Dependencies

- T001 is the only change
- T002–T004 are verification

## Status

✅ **All tasks complete** — implemented in `002-bug-fixes-batch1` branch.
