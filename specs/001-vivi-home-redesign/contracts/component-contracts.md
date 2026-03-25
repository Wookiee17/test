# Component Contracts: Ask Vivi Home Page Redesign

**Branch**: `001-vivi-home-redesign` | **Date**: 2026-03-19

---

## AskViviHome

**File**: `src/components/askVivi/AskViviHome.tsx`
**Purpose**: Root home page component. Rendered by `AskVivi.tsx` when `showPrompts === true` (no active session, no user input).

```typescript
interface AskViviHomeProps {
  onSubmit: (question: string) => void;
  // Called when user types in input and submits — triggers new chat session
  // Parent (AskVivi.tsx) handles session creation and navigation
}
```

**Renders**:
- User avatar (circle, initials)
- Input bar with send button
- CrmCardsRow
- Four HomePanels (Accounts, People, Deals, Meetings)

---

## CrmCardsRow

**File**: `src/components/askVivi/home/CrmCardsRow.tsx`
**Purpose**: Horizontally scrollable row of recently viewed CRM records with left/right arrow navigation.

```typescript
interface CrmCardsRowProps {
  onCardClick: (name: string) => void;
  // Called with record.name when user clicks a card
  // Parent pre-fills input bar with this value
}
```

**Internal behavior**:
- Fetches recently viewed records via `useRecentlyViewedQuery()`
- Uses existing `Carousel` / `CarouselContent` / `CarouselPrevious` / `CarouselNext` from `src/components/ui/carousel.tsx`
- Shows loading skeleton, error state, or empty state independently

---

## MeetingsPanel

**File**: `src/components/askVivi/home/MeetingsPanel.tsx`
**Purpose**: Displays today's meetings from the agenda API.

```typescript
interface MeetingsPanelProps {
  // No external props — fully self-contained with internal data fetching
}
```

**Internal behavior**:
- Fetches agenda via `useAgendaQuery()` hook
- Clicking a meeting card → `navigate('/m/{meetingId}')`
- Clicking "Join" button → `window.open(onlinemeetinglink, '_blank')`
- States: loading skeleton | error | empty ("No meetings today") | list of MeetingCards

---

## CrmPanel

**File**: `src/components/askVivi/home/CrmPanel.tsx`
**Purpose**: Generic panel for Accounts, People, or Deals — shows recently viewed records of one type.

```typescript
interface CrmPanelProps {
  type: 'accounts' | 'people' | 'deals';
  label: string; // "Accounts" | "People" | "Deals"
}
```

**Internal behavior**:
- Fetches recently viewed records by type via `useRecentlyViewedQuery(type)`
- States: loading skeleton | error | empty | list of record name rows
- Each panel is fully independent — failure does not affect siblings

---

## useAgendaQuery (TanStack Query hook)

**File**: `src/components/askVivi/home/useAgendaQuery.ts`

```typescript
function useAgendaQuery(): UseQueryResult<AgendaMeeting[], Error>
// Fetches today's meetings from agenda API
// Uses today's date in user's local timezone
// authToken from localStorage
// staleTime: 5 minutes
// retry: 1
```

---

## useRecentlyViewedQuery (TanStack Query hook)

**File**: `src/components/askVivi/home/useRecentlyViewedQuery.ts`

```typescript
function useRecentlyViewedQuery(
  type?: 'contact' | 'account' | 'deal' | 'people'
): UseQueryResult<CrmRecord[], Error>
// Fetches recently viewed CRM records, optionally filtered by type
// staleTime: 5 minutes
// retry: 1
```

---

## agendaApi (API client)

**File**: `src/api/agendaApi.ts`

```typescript
export const agendaApi = {
  getMeetings: async (userId: string, date: string): Promise<AgendaMeeting[]>
  // date format: YYYY-MM-DD
  // Uses config.apis.meetingsData base URL
  // Throws on non-200 response
}
```

---

## Integration Point: AskVivi.tsx

**Modification**: Replace the current `showPrompts` welcome div with:

```typescript
{showPrompts && (
  <AskViviHome onSubmit={(q) => { setQuestion(q); submitQuestion(q); }} />
)}
```

The `question` state and `submitQuestion` function already exist in `AskVivi.tsx`. `AskViviHome` receives only the submit callback — all session creation logic stays in the parent.
