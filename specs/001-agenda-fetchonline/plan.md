# Implementation Plan: Agenda fetchOnline Flag

**Branch**: `001-agenda-fetchonline` | **Date**: 2026-04-02 | **Spec**: [spec.md](spec.md)

## Summary

Add a `fetchOnline` query parameter to the agenda API call. It is `true` on the first home page load after login, and `false` on all subsequent loads in the same session. The flag is tracked via a pure in-memory module-level variable (`src/api/agendaSession.ts`) that resets automatically on hard refresh and explicitly when each auth flow writes the `authToken` to localStorage.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React hooks, native `fetch` (no new deps)
**Storage**: In-memory module variable only — no localStorage, sessionStorage, IndexedDB
**Testing**: Manual browser DevTools (Network tab); Playwright E2E for regression
**Target Platform**: Web browser (React SPA, Vite 5 + SWC)
**Project Type**: Frontend web application
**Performance Goals**: Zero latency impact — one boolean read per fetch
**Constraints**: Must not break existing agenda fetch flow; no new dependencies
**Scale/Scope**: 8 files touched (1 new, 7 modified)

## Constitution Check

No project constitution configured. Applying CLAUDE.md standards:

- [x] No axios — uses native `fetch` ✅
- [x] No new Context providers — uses module-level variable ✅
- [x] Auth via `authToken` header preserved ✅
- [x] No hardcoded URLs — uses `config.apis.company` ✅
- [x] Co-located utility in `src/api/` ✅
- [x] TypeScript strict: false compliant ✅

## Project Structure

### Documentation (this feature)

```text
specs/001-agenda-fetchonline/
├── plan.md           ← this file
├── research.md       ← Phase 0 output
├── data-model.md     ← Phase 1 output
├── quickstart.md     ← Phase 1 output
└── tasks.md          ← Phase 2 output (/speckit.tasks)
```

### Source Code (files touched)

```text
src/
├── api/
│   ├── agendaApi.ts              ← modified: add fetchOnline param
│   └── agendaSession.ts          ← NEW: session flag module
├── components/askVivi/home/
│   └── useAgendaQuery.ts         ← modified: read flag, pass to API, mark on success
└── pages/auth/
    ├── Login.tsx                 ← modified: resetFetchOnlineFlag() after authToken write
    ├── OAuthLoading.tsx          ← modified: resetFetchOnlineFlag() after authToken write
    ├── Verify.tsx                ← modified: resetFetchOnlineFlag() after authToken write
    ├── GoogleSamlCallback.tsx    ← modified: resetFetchOnlineFlag() after authToken write
    ├── GoogleSamlHandler.tsx     ← modified: resetFetchOnlineFlag() after authToken write
    └── SamlCallback.tsx          ← modified: resetFetchOnlineFlag() at both authToken write points
```

**Structure Decision**: Single-project web app. All changes are within `src/`. New file `agendaSession.ts` sits alongside `agendaApi.ts` in `src/api/` — co-located with the code it supports.

## Phase Roadmap

### Phase 1 — Core Implementation (P1, ~30 min)

**Goal**: `fetchOnline` flag works correctly for the primary login → home page flow.

Tasks:
1. Create `src/api/agendaSession.ts` with `shouldFetchOnline()`, `markFetchedOnline()`, `resetFetchOnlineFlag()`
2. Update `src/api/agendaApi.ts` — add `fetchOnline` param to `getAgenda()`
3. Update `src/components/askVivi/home/useAgendaQuery.ts` — read flag, pass to API, mark on success only
4. Update `src/pages/auth/Login.tsx` — call `resetFetchOnlineFlag()` after authToken write

**Gate**: First login → home page shows `fetchOnline=true` in Network tab; second visit shows `fetchOnline=false`.

### Phase 2 — Auth Flow Coverage (P1, ~20 min)

**Goal**: Flag resets correctly across all auth flows (OAuth, SAML, OTP).

Tasks:
5. Update `src/pages/auth/OAuthLoading.tsx`
6. Update `src/pages/auth/Verify.tsx`
7. Update `src/pages/auth/GoogleSamlCallback.tsx`
8. Update `src/pages/auth/GoogleSamlHandler.tsx`
9. Update `src/pages/auth/SamlCallback.tsx` (two write points)

**Gate**: OAuth and SAML login flows also trigger `fetchOnline=true` on first home page load.

### Phase 3 — Verification & Regression (P2, ~15 min)

**Goal**: Confirm all test scenarios pass and no regressions introduced.

Tasks:
10. Manual verification of all 7 test scenarios from `quickstart.md`
11. TypeScript check (`npx tsc --noEmit`)
12. Build check (`npm run build`)

**Gate**: All scenarios pass; build clean; no TypeScript errors.

## Complexity Tracking

No constitution violations. Minimal in-memory flag — simplest possible implementation.
