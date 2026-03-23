# Implementation Plan: Ask Vivi Home Page Redesign

**Branch**: `001-vivi-home-redesign` | **Date**: 2026-03-19 | **Spec**: [spec.md](./spec.md)

## Summary

Redesign the Ask Vivi home page (shown when no active chat session exists) to match a structured wireframe: user avatar → full-width input bar → horizontally scrollable recent CRM cards row → four content panels (Accounts, People, Deals, Meetings). The Meetings panel fetches today's agenda from the existing `VITE_MEETINGS_DATA_API_BASE_URL` API. CRM panels show recently viewed records from a dedicated recently-viewed API endpoint. Built with existing shadcn/ui + Tailwind patterns, Fluent UI icons, and Teams-style colors (`#444791` / `#6264A7`).

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui (Radix), Tailwind CSS 3, TanStack Query v5, Fluent UI icons (`@fluentui/react-icons`), Embla Carousel (existing `ui/carousel.tsx`)
**Storage**: No new storage — reads `localStorage` for `authToken`, `email`, `userId`
**Testing**: Manual + Playwright E2E (end of phases)
**Target Platform**: Web (desktop-first, responsive)
**Performance Goals**: Home page fully rendered in < 2s; meetings appear within 2s; CRM panels within 3s
**Constraints**: No new npm packages; no axios; no hardcoded API URLs; authToken required on all API calls
**Scale/Scope**: Single-user view; up to 10 CRM cards, up to 10 meetings per day

---

## Constitution Check

Constitution is a template placeholder (not project-specific). No gates to enforce. No violations. ✓

---

## Project Structure

### Documentation (this feature)

```text
specs/001-vivi-home-redesign/
├── plan.md                        ← this file
├── research.md                    ← Phase 0 output ✓
├── data-model.md                  ← Phase 1 output ✓
├── quickstart.md                  ← Phase 1 output ✓
├── contracts/
│   └── component-contracts.md    ← Phase 1 output ✓
└── tasks.md                       ← Phase 2 output (/speckit.tasks)
```

### Source Code (new files + modifications)

```text
src/
├── api/
│   └── agendaApi.ts               (NEW — agenda API client)
├── components/
│   └── askVivi/
│       ├── AskVivi.tsx            (MODIFY — replace showPrompts div with <AskViviHome />)
│       ├── AskViviHome.tsx        (NEW — home page root component)
│       └── home/
│           ├── CrmCardsRow.tsx    (NEW — scrollable recent CRM cards)
│           ├── MeetingsPanel.tsx  (NEW — today's meetings panel)
│           ├── CrmPanel.tsx       (NEW — accounts/people/deals panel)
│           ├── useAgendaQuery.ts  (NEW — TanStack Query hook for agenda API)
│           └── useRecentlyViewedQuery.ts  (NEW — TanStack Query hook for recently viewed)
```

---

## Phase 1 — Home Layout Shell (Avatar + Input + Panel Grid)

**Goal**: Render the static home page layout with avatar, working input bar, and empty panel grid. Meetings/CRM data not yet wired.

**Files**:
- `src/components/askVivi/AskViviHome.tsx` (create)
- `src/components/askVivi/AskVivi.tsx` (modify — swap welcome div)

**Implementation details**:

### AskViviHome.tsx layout

```
┌─────────────────────────────────────────────────┐
│                  [Avatar circle]                 │
│            [Full-width Input + Send]             │
│   < [Card] [Card] [Card] [Card] [Card] >        │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │ Accounts │ │  People  │ │  Deals   │ │ Meetings │ │
│ │          │ │          │ │          │ │          │ │
│ │          │ │          │ │          │ │          │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
└─────────────────────────────────────────────────┘
```

**Avatar**: `w-16 h-16 rounded-full bg-[#6264A7] text-white` — initials from `localStorage.getItem('email')[0].toUpperCase()`

**Input bar**: Full width, `bg-muted rounded-lg` — controlled input. On submit calls `props.onSubmit(value)`. Send button uses `bg-[#444791]` or `bg-[#6264A7]`. ChevronDoubleRight icon from Fluent UI (`ChevronDoubleRightRegular`) for the `>>` visual.

**Panel grid**: `grid grid-cols-4 gap-3` on desktop, `grid-cols-2` on tablet/mobile.

**AskVivi.tsx modification**:
```tsx
// Replace the existing showPrompts welcome div:
{showPrompts ? (
  <AskViviHome onSubmit={(q) => { setQuestion(q); submitQuestion(q); }} />
) : (
  // ... existing chat messages view
)}
```

**Acceptance test**:
- Open `/vivi` with no session → see avatar, input bar, 4 empty panels
- Type in input + press Enter → new session created, navigates to chat

---

## Phase 2 — Meetings Panel

**Goal**: Wire the Meetings panel to the agenda API. Show today's meetings as cards with subject, time, join button.

**Files**:
- `src/api/agendaApi.ts` (create)
- `src/components/askVivi/home/useAgendaQuery.ts` (create)
- `src/components/askVivi/home/MeetingsPanel.tsx` (create)

### agendaApi.ts

```typescript
import { config } from '@/config/env';

const getAuthToken = () => localStorage.getItem('authToken') ?? '';
const getUserId = () => localStorage.getItem('userId') ?? localStorage.getItem('email') ?? '';

export const agendaApi = {
  getMeetings: async (userId: string, date: string) => {
    const res = await fetch(
      `${config.apis.meetingsData}/api/v1/${userId}?date=${date}`,
      { headers: { authToken: getAuthToken(), accept: 'application/json' } }
    );
    if (!res.ok) throw new Error('Agenda API error');
    const json = await res.json();
    return json.data?.meetings ?? [];
  },
};
```

### useAgendaQuery.ts

```typescript
import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';
import { format } from 'date-fns'; // already available or use toISOString slice

export function useAgendaQuery() {
  const userId = localStorage.getItem('userId') ?? '';
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  return useQuery({
    queryKey: ['agenda', userId, today],
    queryFn: () => agendaApi.getMeetings(userId, today),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
```

### MeetingsPanel.tsx

States:
- **Loading**: 3 skeleton cards (`h-14 rounded-lg bg-muted animate-pulse`)
- **Error**: `"Could not load meetings"` with muted text
- **Empty**: `"No meetings today"` centered with calendar icon
- **Loaded**: List of meeting cards

Meeting card layout:
```
┌────────────────────────────────────────────────┐
│ [CalendarIcon] Subject line               [Join]│
│               9:00 AM – 9:30 AM                │
└────────────────────────────────────────────────┘
```
- Entire card is clickable → `navigate('/m/${meeting.id}')`
- Join button (only when `onlinemeetinglink` exists): `e.stopPropagation()` then `window.open(link, '_blank')`
- Time: Format ISO string to local time using `toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })`
- Icon: `CalendarLtr20Regular` from `@fluentui/react-icons`

**Acceptance test**:
- Open `/vivi` → Meetings panel shows loading skeleton → loads today's meetings
- No meetings → shows "No meetings today"
- API fail → shows error state, other panels unaffected
- Click meeting card → navigates to `/m/{id}`
- Click Join → opens link in new tab

---

## Phase 3 — CRM Cards Row

**Goal**: Scrollable row of recently viewed CRM records using the Carousel component. Clicking pre-fills the input.

**Files**:
- `src/components/askVivi/home/useRecentlyViewedQuery.ts` (create)
- `src/components/askVivi/home/CrmCardsRow.tsx` (create)

### useRecentlyViewedQuery.ts

```typescript
export function useRecentlyViewedQuery(type?: string) {
  return useQuery({
    queryKey: ['recently-viewed', type],
    queryFn: async () => {
      // ENDPOINT ID: confirm with backend — placeholder pattern below
      const params = new URLSearchParams({ limit: '10' });
      if (type) params.set('type', type);
      const res = await fetch(`${config.apis.main}/{RECENTLY_VIEWED_ENDPOINT}?${params}`, {
        headers: { authToken: localStorage.getItem('authToken') ?? '', accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Recently viewed API error');
      const json = await res.json();
      return json.data?.items ?? [];
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
```

**Note**: Replace `{RECENTLY_VIEWED_ENDPOINT}` with actual endpoint ID from backend.

### CrmCardsRow.tsx

Uses `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext` from `src/components/ui/carousel.tsx`.

Each card:
```
┌──────┐
│  AV  │  ← Avatar circle (initials or image)
│ Name │  ← name truncated to 1 line, text-xs
└──────┘
```
- Avatar: `w-10 h-10 rounded-full bg-[#6264A7] text-white text-xs font-semibold`
- Card size: `w-16` per item
- On click: `props.onCardClick(record.name)`
- Loading: 5 skeleton circles
- Empty: hide row entirely
- Error: hide row (silent)

**Acceptance test**:
- Open `/vivi` → CRM cards row shows loading → loads records
- Click card → input bar pre-filled with record name
- More than 5 cards → arrow navigation works

---

## Phase 4 — Accounts, People & Deals Panels

**Goal**: Wire the three CRM panels using the same `useRecentlyViewedQuery` hook with type filtering.

**Files**:
- `src/components/askVivi/home/CrmPanel.tsx` (create)
- `src/components/askVivi/AskViviHome.tsx` (update — replace empty panel placeholders)

### CrmPanel.tsx

```typescript
interface CrmPanelProps {
  type: 'accounts' | 'people' | 'deals';
  label: string;
}
```

States: loading (3 skeleton rows) | error | empty | loaded (list of record names)

Record row layout:
```
[PersonIcon] Name of Record
```
Icons: `BuildingRegular` for accounts, `PersonRegular` for people, `BriefcaseRegular` for deals (all from `@fluentui/react-icons`).

**Acceptance test**:
- Open `/vivi` → Accounts/People/Deals panels load independently
- Empty state shown per panel when no records of that type
- Panel failure does not crash other panels

---

## Phase 5 — Polish & Integration

**Goal**: Final visual polish, responsive layout, dark mode verification, and integration review.

**Tasks**:
1. Verify dark mode — all panels use CSS variable classes, no hardcoded light colors
2. Responsive grid: `grid-cols-4` → `grid-cols-2` at `md` breakpoint; CRM cards row scrolls on mobile
3. Animation: `animate-in fade-in` on home page mount (matches existing AskVivi pattern)
4. Loading state timing: ensure all 4 panels load independently (no waterfall blocking)
5. Remove old welcome div from AskVivi.tsx cleanly (no leftover dead code)
6. Verify `onSubmit` callback correctly triggers session creation and navigation
7. Run Playwright E2E test covering: home load → submit question → meeting click → CRM card click

---

## Implementation Order (Dependency Graph)

```
Phase 1 (layout shell)
    └→ Phase 2 (meetings panel)     ← depends on agendaApi.ts
    └→ Phase 3 (CRM cards row)      ← depends on useRecentlyViewedQuery
        └→ Phase 4 (CRM panels)     ← reuses useRecentlyViewedQuery
            └→ Phase 5 (polish)
```

Phases 2, 3 can be developed in parallel after Phase 1. Phase 4 requires Phase 3's hook. Phase 5 requires all prior phases.

---

## Risk Log

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Recently viewed API endpoint does not exist | Medium | Medium | Fallback to empty state; confirm with backend before Phase 3 |
| User ID not available in localStorage | Low | High | Check `userId` key; fallback to parsing from JWT or email |
| Agenda API base URL misconfigured in env | Low | High | Verify `VITE_MEETINGS_DATA_API_BASE_URL` in `.env.development` before Phase 2 |
| Dark mode color inconsistency | Low | Low | Use only CSS variable classes; verify with theme toggle |
