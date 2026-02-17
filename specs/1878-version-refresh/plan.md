# Implementation Plan: Live Version Sync Prompt

**Branch**: `1878-version-refresh` | **Date**: 2026-02-09 | **Spec**: [specs/1878-version-refresh/spec.md](./spec.md)
**Input**: Feature specification from `/specs/1878-version-refresh/spec.md`

## Summary

Implement a robust client-side version watchdog that calls `/A9F1C2D3` (with `x-client=saleslife` and encoded LinkedIn URL parameter supplied where required) on initial load and after every route change. Compare the live version with the cached version, prompt the user to refresh when a mismatch is detected, execute the existing cache-clearing routine before reload, and log telemetry. The solution must also handle endpoint failures gracefully while ensuring production users always land on the latest build.

## Technical Context

**Language/Version**: TypeScript 5.x + React 18 (Vite toolchain)  
**Primary Dependencies**: React Router 6 (route events), TanStack Query, local storage APIs, existing `useVersionCheck` hook, Fluent UI toast infrastructure  
**Storage**: Browser localStorage + sessionStorage + Cache API (already managed)  
**Testing**: Jest + React Testing Library (NEEDS CLARIFICATION: confirm active test harness)  
**Target Platform**: Browser SPA (desktop-first)  
**Project Type**: Single-page React web app  
**Performance Goals**: Version check (<1s) on route changes, minimal blocking UI  
**Constraints**: Production-only enforcement, must reuse existing cache-clearing routine, avoid reload loops  
**Scale/Scope**: Impacts all authenticated routes and global providers

## Constitution Check

The constitution template is currently empty, so no explicit governance gates can be evaluated. Treat this as a soft pass but call out that formal principles NEED CLARIFICATION for future audits.

## Project Structure

### Documentation (this feature)

```text
specs/1878-version-refresh/
├── plan.md
├── spec.md
├── research.md          # Phase 0 (to be created)
├── data-model.md        # Phase 1 (to be created)
├── quickstart.md        # Phase 1 (to be created)
├── contracts/           # Phase 1 (to be created)
└── tasks.md             # Phase 2 (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── App.tsx                 # Mount point, Router, providers
├── hooks/
│   └── useVersionCheck.ts  # Current version logic (needs overhaul)
├── utils/
│   └── analytics.ts
├── version.ts              # Build metadata
├── components/
│   ├── common/VersionInfo.tsx
│   └── ui/{toaster,sonner}
└── router listeners spread across components

src/services/
└── apiClient? (confirm location for fetch helpers)

tests/
└── (TBD – identify or add unit tests for hook)
```

**Structure Decision**: Stay within existing SPA structure; update `useVersionCheck` hook, possibly add helper under `src/services/versionService.ts`, and wire router-level effect via `App.tsx` or a new provider to ensure every route change triggers the check.

## Phase 0: Outline & Research

1. Document `/A9F1C2D3` contract (method, params, headers, response schema).  
2. Confirm existing cache-clearing routine invocation contract (currently private inside hook).  
3. Determine best place to monitor route changes (`useLocation`, `useNavigationType`, or dedicated `PageViewTracker`).  
4. Evaluate existing telemetry/logging hooks for emitting version events.  
5. Capture retry/backoff requirements for endpoint failures.

Deliverable: `research.md` summarizing API contract, router hook strategy, and telemetry approach.

## Phase 1: Design & Contracts

1. **Data model**: Define `VersionSnapshot` and `RefreshPromptState` structures in `data-model.md`.  
2. **Contracts**: Document `/A9F1C2D3` request/response in OpenAPI-style under `contracts/version-check.md`.  
3. **Quickstart**: Author instructions in `quickstart.md` for manually testing version mismatches using devtools/localStorage overrides.  
4. **Agent Context**: Update `.specify/memory/constitution.md` once actual principles exist (currently placeholder).

Re-run constitution check after design (still pending until constitution defined).

## Phase 2: Implementation Plan

1. **Hook refactor**: 
   - Move network call into `versionService.fetchLiveVersion({ linkedinUrl, xClient })` (handles headers + retries).  
   - Extend `useVersionCheck` to accept router location (dependency array) so it re-runs post-navigation.  
   - Ensure first run seeds cached version when absent.

2. **Route listener**: In `App.tsx`, derive encoded LinkedIn URL (if required) or fallback to org context, then call hook with `useLocation()` so it fires on each pathname change.

3. **Prompt UX**: 
   - Introduce context or store for `RefreshPromptState`.  
   - Use Fluent UI toast/modal to block until refresh occurs.  
   - Message instructs user to refresh + describes automatic cache clear.

4. **Cache clearing**: Reuse `clearCache` routine; expose outcome as Promise so UI can show progress indicator before `window.location.reload()`.

5. **Telemetry**: Hook into existing analytics/logging (e.g., `initAnalytics`) to record mismatch events.  

6. **Error handling**: 
   - Implement exponential backoff with jitter for `/A9F1C2D3`.  
   - Show warning banner if check fails after N retries, but allow manual retry CTA.

7. **Testing**: 
   - Unit-test version comparison logic and retry/backoff using Jest.  
   - Add integration-style test using React Testing Library + MemoryRouter to confirm prompt behavior.

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Endpoint unavailable blocks users | High | Use non-blocking warning unless mismatch confirmed; cache last-known version |
| Infinite reload loop | High | Persist `reload_attempt_count` + guard rails already in hook |
| Multiple route changes spawn duplicate requests | Medium | Debounce by tracking inflight promise per version fetch |
| Cache clear removes essential keys | Medium | Maintain allowlist (already present) and add regression tests |

## Open Questions

1. Does `/A9F1C2D3` require the LinkedIn URL for every route? If not available, what default should be used?  
2. Should we present modal, toast, or full-screen blocker for the refresh prompt?  
3. What telemetry sink (e.g., Segment, custom logging) should receive version mismatch events?

## Complexity Tracking

No constitution-defined gates; no variances to justify yet.
