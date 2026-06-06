# Implementation Plan: Sentry Observability Follow-up Fixes

**Branch**: `5168-sentry-fixes` | **Date**: 2026-06-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/5168-sentry-fixes/spec.md`

## Summary

Four isolated, low-risk fixes to the already-merged SAL-460 frontend error-tracking layer, so production errors are attributable and unreported server errors are caught:

1. **US1 (P1)** — Restore Sentry user context from persisted session on app startup ([src/main.tsx](../../src/main.tsx)).
2. **US2 (P2)** — Add a 5xx/network safety net to the global fetch interceptor ([src/utils/authUtils.ts](../../src/utils/authUtils.ts)).
3. **US3 (P2)** — Attach the environment `baseUrl` to every captured API error ([src/utils/errorTracking.ts](../../src/utils/errorTracking.ts)).
4. **US4 (P3)** — Gate `captureApiError` call sites on 5xx/network instead of `!res.ok` across [src/api/](../../src/api/).

Technical approach: reuse the existing `setUser`, `captureApiError`, and `config` primitives — no new modules, dependencies, types, routes, or persistence. All capture stays best-effort (try/catch already present in helpers; new call sites guard accordingly). The four changes are independent and can land/ship in any order; recommended order is by value (US1 → US2 → US3 → US4).

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18  
**Primary Dependencies**: `@sentry/react` (already integrated), native `fetch`, centralized config at `src/config/env.ts`  
**Storage**: `localStorage` only — reads existing `userId` key (set by login flow); no new keys  
**Testing**: Vitest unit tests for the pure/decision logic (status gating, URL extraction, presence of `baseUrl`); manual verification in Sentry dashboard for end-to-end attribution. Per project rule: **no test exercises a delete and no test touches DB migrations.**  
**Target Platform**: Browser (Vite 5 + SWC build)  
**Project Type**: Web application — frontend only (single `src/` tree)  
**Performance Goals**: No measurable runtime cost — the interceptor already wraps every fetch; this adds one status comparison and a best-effort capture on the 5xx branch only  
**Constraints**: Best-effort observability — no change may throw or alter success-path behavior or the existing logout-on-401 flow  
**Scale/Scope**: ~4 source files directly edited + ~7 files in `src/api/` (~30 `captureApiError` call sites). No data-model or contract surface for external consumers changes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution (`.specify/memory/constitution.md`) is an unfilled template — no ratified principles to gate against. Falling back to the binding rules in `CLAUDE.md` and project memory:

| Rule (CLAUDE.md / memory) | Compliance |
|---|---|
| Native `fetch`, no axios | ✅ Interceptor already wraps native `fetch`; unchanged |
| Use `config` from `src/config/env.ts`, never hardcode URLs | ✅ `baseUrl` sourced from `config.apis.main` |
| Don't add `strict: true` / keep loose TS | ✅ No tsconfig changes |
| No new Context providers | ✅ None added |
| Auth `authToken` pattern untouched; never log/expose tokens | ✅ Only reads `userId`; 401 logout flow preserved verbatim |
| No new global CSS / UI libs | ✅ No UI changes |
| Tests: no DELETE, no DB migrations | ✅ Tests cover gating/URL logic only |

**Result**: PASS — no violations, Complexity Tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/5168-sentry-fixes/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (internal contracts only)
├── checklists/
│   └── requirements.md  # From /speckit.specify
└── tasks.md             # /speckit.tasks output (not created here)
```

### Source Code (repository root)

```text
src/
├── main.tsx                 # US1 — restore setUser from localStorage after Sentry.init()
├── utils/
│   ├── authUtils.ts         # US2 — add 5xx branch to setupFetchInterceptor()
│   └── errorTracking.ts     # US3 — add baseUrl: config.apis.main to captureApiError extra
├── config/
│   └── env.ts               # (read-only) provides config.apis.main
└── api/                     # US4 — change !res.ok → (status >= 500 || status === 0) at captureApiError sites
    ├── activityApi.ts       # 6 call sites
    ├── agendaApi.ts         # 3
    ├── attendeesApi.ts      # 3
    ├── chatApi.ts           # 5
    ├── filesApi.ts          # 6
    ├── promptsApi.ts        # 1
    └── releaseNotesApi.ts   # 6

src/**/__tests__/  or  *.test.ts   # Vitest unit tests for decision logic
```

**Structure Decision**: Single frontend `src/` tree (Option 2 — web app, frontend only). No backend changes. Edits are surgical and confined to the files listed; US4 is a mechanical condition swap repeated across the `src/api/` call sites enumerated above.

## Complexity Tracking

> No constitution violations — section intentionally empty.
