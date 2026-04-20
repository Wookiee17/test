# Implementation Plan: Single View Mode (SAL-65)

**Branch**: `001-single-view-mode` | **Date**: 2026-04-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-single-view-mode/spec.md`

---

## Summary

Detect `?singleView=true` in the URL and conditionally hide `<AppHeader />` and `<Sidebar />` in `Dashboard.tsx` so the Mac app's embedded WebView shows only the main content area. Pure frontend — 1 file changed, ~2 lines of logic.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6 (`useSearchParams`)
**Storage**: N/A — in-memory React state only
**Testing**: Manual browser testing + Playwright E2E
**Target Platform**: Web (Vite 5 SPA, served in Mac app WKWebView)
**Project Type**: Web application (React SPA)
**Performance Goals**: Zero runtime overhead — boolean flag read once on mount
**Constraints**: Must not affect any user not passing `?singleView=true`; no new packages; no API calls
**Scale/Scope**: Single component change (`Dashboard.tsx`); affects all routes rendered inside Dashboard

---

## Constitution Check

*No project-specific constitution file exists. Evaluated against CLAUDE.md standards.*

| Gate | Status | Notes |
|------|--------|-------|
| No new Context providers | ✅ Pass | Using `useState` + `useSearchParams` — no new Context |
| No axios (native fetch only) | ✅ Pass | No API calls in this feature |
| No hardcoded API URLs | ✅ Pass | No API calls |
| shadcn/ui for UI components | ✅ Pass | No new UI components needed |
| `cn()` for Tailwind classes | ✅ Pass | No new classes needed |
| Co-locate feature utils | ✅ Pass | All logic stays in Dashboard.tsx |
| No breaking changes | ✅ Pass | Guarded behind `?singleView=true` param |

**GATE RESULT**: All pass. Proceed to implementation.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-single-view-mode/
├── plan.md          ← This file
├── research.md      ← Phase 0: decisions on detection & persistence
├── data-model.md    ← Phase 1: isSingleView state model & layout impact
├── quickstart.md    ← Phase 1: implementation guide & test scenarios
├── contracts/       ← N/A (no external interfaces)
├── checklists/
│   └── requirements.md
└── tasks.md         ← Phase 2 output (from /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── Dashboard.tsx        ← ONLY file changed
│       ├── const isSingleView = searchParams.get('singleView') === 'true'
│       ├── {!isSingleView && <AppHeader ... />}
│       └── {!isSingleView && <Sidebar ... />}
└── components/
    ├── AppHeader.tsx         ← No changes
    └── Sidebar.tsx           ← No changes
```

**Structure Decision**: Single project (React SPA). Feature touches only `Dashboard.tsx` — no new files, no new folders.

---

## Phase Roadmap

### Phase 1 — Core Implementation (P1, blocks all other stories)

**Goal**: Detect `singleView=true` and hide nav chrome in Dashboard.

**Tasks**:
1. In `Dashboard.tsx`, derive `isSingleView` from existing `useSearchParams` call
2. Wrap `<AppHeader />` in `{!isSingleView && ...}` conditional
3. Wrap `<Sidebar />` in `{!isSingleView && ...}` conditional
4. Verify content `div` naturally fills full viewport (no extra CSS needed)

**Acceptance**: US1 + US2 both pass (chrome hidden; persists across client-side nav)

**Estimated effort**: 15–30 minutes

---

### Phase 2 — Verification & Regression (P1)

**Goal**: Confirm no regression to standard (non-singleView) users.

**Tasks**:
1. Test all primary routes with `?singleView=true` — verify chrome-free
2. Test all primary routes without param — verify full chrome displays
3. Test `?singleView=false`, `?singleView=1` — verify treated as normal mode
4. Test internal navigation (click links) in singleView mode — verify persistence
5. Test auth (page loads with existing `authToken`) — verify no login redirect

**Acceptance**: SC-001 through SC-005 all verified

---

## Complexity Tracking

No constitution violations. No complexity justification required.
