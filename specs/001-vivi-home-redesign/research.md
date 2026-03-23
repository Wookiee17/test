# Research: Ask Vivi Home Page Redesign

**Date**: 2026-03-19 | **Branch**: `001-vivi-home-redesign`

---

## Decision 1: Empty State Detection (How to show the Home Page)

**Decision**: Use existing `showPrompts` condition — `!hasUserInput && messages.length === 0` — as the gate to render `AskViviHome` in place of the current "Hello from Vivi" screen.

**Rationale**: AskVivi.tsx already has this condition at lines 654–655. We replace the current simple welcome div with the new `<AskViviHome />` component under the same condition. No new routing or state management needed.

**Alternatives considered**: New route `/vivi/home` (rejected — adds routing complexity and breaks existing `/vivi` direct link behavior).

---

## Decision 2: Meetings Panel API

**Decision**: Use the agenda API (`VITE_MEETINGS_DATA_API_BASE_URL + /api/v1/{userId}?date={today}`) confirmed by the user's curl test. Wrap in a new `useAgendaQuery` TanStack Query hook.

**Rationale**: The user explicitly confirmed this endpoint. Response shape `{ data: { meetings: [...] } }` is well-defined. The existing events endpoint (`/CD2B5156`) is already used for the sidebar events list — using a separate endpoint for the Meetings panel keeps concerns separated.

**Key API details**:
- Base URL: `config.apis.meetingsData` (from `VITE_MEETINGS_DATA_API_BASE_URL`)
- Path: `/api/v1/{userId}?date={YYYY-MM-DD}`
- Auth: `authToken` header
- Response: `{ success, data: { meetings: [{ id, subject, start, end, location, isorganizer, onlinemeetinglink, ... }] } }`

**User ID source**: Not stored in localStorage directly. Must be extracted from the user profile API or auth context. The existing app uses `localStorage.getItem("email")` for avatar initials — the userId for the agenda API will come from the same user context pattern used in existing meeting/event API calls. Check `localStorage.getItem("userId")` or derive from existing auth patterns.

**Alternatives considered**: Reuse `/CD2B5156` events endpoint (rejected — different data shape and already used for sidebar; cleaner to use the dedicated agenda API per user's request).

---

## Decision 3: Recently Viewed CRM Records API

**Decision**: No dedicated "recently viewed" API currently exists in the codebase. We define a new API client function `getRecentlyViewed(type?: 'contact'|'account'|'deal'|'people')` that calls the main API. During implementation, the developer must confirm the actual endpoint with the backend team. Placeholder: `GET {API_BASE_URL}/recently-viewed?type={type}&limit=10`.

**Rationale**: Spec clarification confirmed this should be a dedicated REST API call. The frontend pattern (fetch with authToken header, TanStack Query) is clear. Actual endpoint ID must be confirmed with backend.

**Fallback for MVP**: If the recently viewed API is not ready, the CRM cards row and Accounts/People/Deals panels render in a "coming soon" empty state rather than blocking the home page.

**Alternatives considered**: Read from IndexedDB cache (rejected per user's clarification Q4 answer); hardcode last session's contact (rejected — too narrow).

---

## Decision 4: CRM Cards Row — Scrollable Component

**Decision**: Use the existing `Carousel` / `CarouselContent` / `CarouselPrevious` / `CarouselNext` components from `src/components/ui/carousel.tsx` (built on Embla Carousel). Each card is a `CarouselItem`.

**Rationale**: Already installed, consistent with existing UI patterns, supports arrow navigation, keyboard, and accessibility out of the box.

**Alternatives considered**: Custom scroll div with manual arrow state (rejected — carousel component already exists and is more robust).

---

## Decision 5: Meeting Card Click vs Join Button

**Decision**: Meeting card click → `navigate('/m/{meetingId}')`. Join button → `window.open(onlinemeetinglink, '_blank')`. These are already the patterns in `AskVivi.tsx` (line 1113+) and will be replicated in `MeetingsPanel.tsx`.

**Rationale**: Consistent with existing `handleMeetingClick` function in AskVivi.tsx.

---

## Decision 6: CRM Card Click — Pre-fill Input

**Decision**: Clicking a CRM card calls a prop callback `onRecordSelect(name: string)` which the parent (`AskViviHome`) passes up to `AskVivi.tsx` to set the `question` state to the record name.

**Rationale**: Keeps the input state in `AskVivi.tsx` (single source of truth), while `AskViviHome` is a presentational component that communicates via props/callbacks.

---

## Decision 7: Fluent UI Usage Level

**Decision**: Use `@fluentui/react-icons` for icons (consistent with existing pattern) and Tailwind CSS + shadcn/ui for layout/cards/buttons. Do NOT introduce Fluent UI React Components (`@fluentui/react-components`) for new layout elements — the codebase uses these minimally (only `Text`, `Skeleton`, icon imports). Use existing CSS variables (`--teams-*`) for color consistency.

**Rationale**: The user requested Fluent UI style — this means using the Teams-style color palette and Fluent icons, not necessarily wrapping everything in Fluent UI React components. The existing codebase makes minimal use of `@fluentui/react-components` and primarily uses shadcn/ui + Tailwind. Matching existing patterns reduces visual inconsistency.

**Icon choices**: Use `@fluentui/react-icons` — e.g., `PersonRegular`, `BuildingRegular`, `CalendarLtr20Regular`, `VideoRegular` for meetings join, `ChevronLeftRegular` / `ChevronRightRegular` for carousel arrows if needed.

---

## Decision 8: User Avatar on Home Page

**Decision**: Render user avatar as a circle with initials derived from `localStorage.getItem("email")` (first character, uppercase). Color: `bg-[#6264A7] text-white` — same as existing user message avatar in AskVivi.tsx. Size: `w-16 h-16` (larger than chat avatar).

**Rationale**: Exact same pattern already used in AskVivi.tsx lines 1838–1846. No profile image API detected.

---

## Decision 9: Theme / Dark-Light Mode

**Decision**: Use Tailwind CSS variable classes (`bg-background`, `text-foreground`, `bg-muted`, `text-muted-foreground`, `border`, etc.) and Teams CSS variables (`var(--teams-selected)`, `var(--teams-icon)`, `var(--teams-avatar)`) for all colors. Use `useTheme()` from `next-themes` only if conditional logic is needed.

**Rationale**: All existing AskVivi components use this pattern. CSS variables are already defined for light and dark modes in `globals.css`.

---

## Resolved Unknowns Summary

| Unknown | Resolved As |
|---|---|
| Empty state trigger | `showPrompts` condition in AskVivi.tsx |
| Meetings API | `VITE_MEETINGS_DATA_API_BASE_URL/api/v1/{userId}?date={today}` |
| Recently viewed API | New endpoint — to be confirmed with backend; fallback to empty state |
| CRM scrollable row | Existing `Carousel` component from `ui/carousel.tsx` |
| Meeting card navigation | `navigate('/m/{meetingId}')` — existing pattern |
| CRM card click | Callback prop → sets `question` state in AskVivi.tsx |
| User ID for agenda API | From localStorage or existing auth context |
| Fluent UI depth | Icons + CSS variables only (no new Fluent layout components) |
| User avatar | Initials circle, `#6264A7` bg — existing pattern |
| Dark/light mode | Tailwind CSS variables + `globals.css` Teams variables |
