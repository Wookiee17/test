# Implementation Plan: Daily Agenda Phase 2 Enhancements

**Branch**: `001-agenda-phase2` | **Date**: 2026-04-07 | **Spec**: [spec.md](spec.md)

## Summary

Three targeted enhancements to the Daily Agenda home screen:
1. **Hide past items** — filter meetings, contacts, accounts, and deals whose `meeting_times` slots have all ended, evaluated at render time using current wall-clock time.
2. **5-item cap with scroll** — constrain each panel list to 5 visible items; enable vertical scroll for overflow; reduce card height dynamically.
3. **Deal logo display** — render the `logo` field from the API response on deal rows in `CrmPanel`, with initials fallback.

All changes are purely client-side. No API modifications are required.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Tailwind CSS 3, shadcn/ui (Radix), Lucide React, React Router v6, TanStack Query v5
**Storage**: IndexedDB (`src/utils/indexedDB.ts`) — existing agenda cache; no schema changes needed
**Testing**: Manual QA + Playwright E2E
**Target Platform**: Web (desktop + mobile responsive)
**Project Type**: Web application (SPA, React frontend only)
**Performance Goals**: Filter is synchronous client-side computation — no latency impact
**Constraints**: No new API endpoints; no new Context providers; no axios; use native `fetch`
**Scale/Scope**: Single home screen card; affects 4 panels (Meetings, Accounts, People, Deals)

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. Applying CLAUDE.md coding standards:

| Gate | Status | Notes |
|------|--------|-------|
| No axios | ✅ Pass | No network changes; existing fetch patterns untouched |
| Use `cn()` for Tailwind | ✅ Pass | Will apply to any conditional class changes |
| No new Context providers | ✅ Pass | Pure component/filter changes only |
| Co-locate hooks/utils in feature folder | ✅ Pass | New utility will live in `src/components/askVivi/home/` |
| shadcn/ui for UI primitives | ✅ Pass | Using existing `img` + Tailwind; no new library |
| No hardcoded API URLs | ✅ Pass | No API changes |

**Gate result: PASS — proceed to Phase 0.**

## Project Structure

### Documentation (this feature)

```text
specs/001-agenda-phase2/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/           ← Phase 1 output (internal UI contracts)
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (affected files)

```text
src/components/askVivi/home/
├── types.ts                  ← Add meeting_times to AgendaContact, AgendaAccount, AgendaDeal
├── MeetingsPanel.tsx         ← Add past-meeting filter + 5-item scroll cap
├── CrmPanel.tsx              ← Add past-CRM-item filter + 5-item scroll cap + deal logo already works
└── agendaUtils.ts            ← NEW: shared isPastMeeting() and filterActiveCrmItems() utilities

src/components/askVivi/
└── AskViviHome.tsx           ← Update card min-h to dynamic height (remove fixed min-h-[200px])
```

**Structure Decision**: All changes are co-located in the existing `src/components/askVivi/home/` feature folder. A single new utility file `agendaUtils.ts` is introduced to keep filter logic testable and reusable across `MeetingsPanel` and `CrmPanel`.

## Phase Roadmap

### Phase 1 — Type Updates & Shared Filter Utility

**Goal**: Add `meeting_times` field to CRM types; create `agendaUtils.ts` with pure filter functions.

**Files changed**:
- `src/components/askVivi/home/types.ts` — add `meeting_times?: { start: string; end: string }[]` to `AgendaContact`, `AgendaAccount`, `AgendaDeal`
- `src/components/askVivi/home/agendaUtils.ts` — create with:
  - `isPastMeeting(meeting: AgendaMeeting): boolean`
  - `hasActiveMeetingTime(meetingTimes: { start: string; end: string }[] | undefined): boolean`

**Acceptance**: Filter functions return correct boolean for past/future ISO timestamps.

---

### Phase 2 — MeetingsPanel: Hide Past + 5-Item Cap

**Goal**: Filter out past meetings; cap list at 5 visible rows with scroll.

**Files changed**:
- `src/components/askVivi/home/MeetingsPanel.tsx`:
  - Apply `isPastMeeting()` filter to `meetings` array before render
  - Wrap list container with `max-h-[<5-item-height>] overflow-y-auto`
  - Remove or adjust `flex-1` growth to allow dynamic height

**Acceptance**: With 7 meetings (2 past), only 5 future ones render; card scrolls to show more if >5 remain.

---

### Phase 3 — CrmPanel: Hide Past + 5-Item Cap

**Goal**: Filter CRM items whose all `meeting_times` have ended; cap lists at 5 with scroll.

**Files changed**:
- `src/components/askVivi/home/CrmPanel.tsx`:
  - After building `records` array, apply `hasActiveMeetingTime()` filter using raw data `meeting_times`
  - Wrap list container with `max-h` + `overflow-y-auto` scroll cap (same pattern as Phase 2)
  - Deal logo: already mapped via `pic: (d.logo as string) || null` — works as-is since `CrmRow` renders `img` when `pic` is set. **No code change needed for logo** — just type update in Phase 1.

**Acceptance**: Contacts/accounts/deals linked only to past meetings are hidden. Logo renders for deals with valid URL; initials fallback for null.

---

### Phase 4 — AskViviHome: Dynamic Card Height

**Goal**: Remove fixed `min-h-[200px]` from grid cards so height shrinks with fewer items.

**Files changed**:
- `src/components/askVivi/AskViviHome.tsx`:
  - Replace `min-h-[200px]` with no minimum (or a small `min-h-0`) on the 4 panel containers

**Acceptance**: A card with 1 item is visually shorter than a card with 5 items.

---

## Complexity Tracking

No constitution violations — no complexity justification required.
