# Implementation Plan: Fix Duplicate Tabs on Entity Card Click

**Branch**: `001-fix-duplicate-tabs` | **Date**: 2026-04-03 | **Spec**: [spec.md](spec.md)

## Summary

Fix a race condition in `TabManager.tsx` where clicking entity cards (contacts, meetings, companies) inside the Meeting page creates duplicate tabs. The root causes are: (1) the meeting tab `useEffect` resets all tabs when `tabs` state changes (because `tabs` is in its dependency array), and (2) `handleContactClick`/`handleCompanyClick` navigate to a nested route which triggers a second `useEffect` that also tries to add the same tab — resulting in both code paths running simultaneously and adding duplicates. The fix isolates and removes these race conditions without changing any UI, API calls, or styling.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, TanStack Query v5
**Storage**: N/A (tab state is ephemeral in-memory React state + localStorage for contact metadata)
**Testing**: Manual / Playwright E2E
**Target Platform**: Web (Vite 5 SPA, Chromium/Edge via Teams)
**Project Type**: Web application (SPA)
**Performance Goals**: Instant tab switching (no added latency)
**Constraints**: No changes to API calls, styling, or non-tab component logic
**Scale/Scope**: Affects 4 entity pages; single file fix (`TabManager.tsx`)

## Constitution Check

*No project constitution defined. Applying SalesLife CLAUDE.md standards:*

- [x] Uses native `fetch` (not axios) — N/A, no API calls in this fix
- [x] No new Context providers — fix stays in existing `TabManager.tsx`
- [x] Uses existing shadcn/ui components — no UI changes
- [x] TypeScript strict: false — maintained
- [x] No hardcoded API URLs — N/A
- [x] Co-location of hooks — N/A, single file change

**GATE: PASS** — Fix is scoped to a single file, no architectural changes.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-duplicate-tabs/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # N/A (no external contracts)
└── tasks.md             # Phase 2 output (from /speckit.tasks)
```

### Source Code (affected files)

```text
src/components/tabs/
└── TabManager.tsx       # ONLY file that changes (1 file, ~30 lines changed)
```

## Phase 0: Research

*See [research.md](research.md)*

## Phase 1: Design

*See [data-model.md](data-model.md) and [quickstart.md](quickstart.md)*

## Phase Roadmap

### Phase 1 — Fix Meeting Tab Effect (Root Cause A)

**Problem**: The meeting `useEffect` at line 239 has `tabs` and `activeTabId` in its dependency array. Every time a nested tab is added (changing `tabs`), the effect re-runs and calls `setTabs([newTab])`, wiping nested tabs.

**Fix**:
- Remove `tabs` and `activeTabId` from the dependency array of the meeting `useEffect`
- Use a functional `setTabs` updater with the previous state to check for existing tabs without needing `tabs` in the dependency array
- Use a ref (`prevMeetingIdRef`) to guard against re-running for the same meeting

**Files**: `src/components/tabs/TabManager.tsx` (lines 239-288)

---

### Phase 2 — Fix Nested Route Effect Race Condition (Root Cause B)

**Problem**: The nested route `useEffect` (line 292-349) also has `tabs` in its dependency array. When `handleContactClick` adds a contact tab AND navigates to `/m/{id}/c/{contactId}`, both the click handler and the route effect try to add the same tab. Since `tabs` in the effect is stale at the time of the click, `tabs.some()` returns false and the effect adds a duplicate.

**Fix**:
- Remove `tabs` from the dependency array of the nested route `useEffect`
- Replace `tabs.some()` with a `setTabs` functional updater that reads `prevTabs` to check existence — guaranteeing up-to-date state without `tabs` as a dependency
- Pattern: `setTabs(prev => prev.some(t => t.id === tabId) ? prev : [...prev, newTab])`

**Files**: `src/components/tabs/TabManager.tsx` (lines 292-349)

---

### Phase 3 — Validate All Entity Pages

Manually verify no regressions on Contact, Company, Deal, and Meeting pages:
- Click same card twice → only 1 tab
- Click different cards → separate tabs
- Close tab → correct tab activates
- Switch tabs → correct content loads
