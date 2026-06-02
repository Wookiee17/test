# Research: Comprehensive Meeting Search (SAL-451)

**Date**: 2026-05-25  
**Branch**: `001-meeting-search`

---

## Decision 1 — Search hook pattern

**Decision**: Create a new `useMeetingSearch` hook modelled directly on the existing `useContactSearch.ts` hook in `src/components/meetings/hooks/`.

**Rationale**: `useContactSearch` already implements the exact pattern needed — TanStack Query `useQuery`, custom `useDebounce(300ms)`, 2-character minimum, `authToken` header, GET request, abort signal. Reusing this pattern keeps the codebase consistent and reduces implementation risk.

**Alternatives considered**:
- Direct fetch inside `MeetingList.tsx` (rejected — no caching, harder to test, diverges from emerging hook pattern)
- SWR library (rejected — project uses TanStack Query v5 as stated in CLAUDE.md)

**Reference file**: `src/components/meetings/hooks/useContactSearch.ts`

---

## Decision 2 — Where to mount the search UI

**Decision**: Add the search bar as a new `MeetingSearchBar` component rendered at the top of `MeetingList.tsx`, above the existing upcoming/past accordion sections.

**Rationale**: `MeetingList.tsx` is the single component that owns the meetings list view. Placing the search bar there requires minimal routing changes and is consistent with the spec requirement that the search bar is "at the top of the meetings list". When search is active, the default accordion layout is replaced by the flat search result list; when search is cleared, the accordion view is restored.

**Alternatives considered**:
- A separate route/page for search results (rejected — spec says no new route)
- Inline search within `MeetingList.tsx` without extracting to a component (rejected — component would grow too large; search bar + type selector + filter is its own self-contained unit)

---

## Decision 3 — Search result display

**Decision**: Render search results as a flat list of `MeetingSearchResultCard` components (not the existing `MeetingTabWrapper` / accordion structure). Each card shows: title, date/time, contacts, account names, and snippet with highlighted matches.

**Rationale**: Search results are a different visual context from the default grouped/sorted meetings list. A flat card list matches the API's flat `data[]` response shape and is the standard search result UX pattern.

**Snippet highlighting**: Pure string split-and-wrap approach — split `descriptionSnippet` on matched query term (case-insensitive), wrap matches in a `<mark>` or `<strong>` tag with a yellow background. No external library needed.

---

## Decision 4 — Pagination: Load More

**Decision**: "Load more" button that appends subsequent pages. Pagination state (`page`) is managed in `useMeetingSearch` hook state. On filter/query change, page resets to 1. Accumulated results stored in hook state as a flat array.

**Rationale**: Spec explicitly chose Load More over infinite scroll. TanStack Query's `useInfiniteQuery` is the natural fit but would add complexity. Given the simplicity of a manual "Load more" append pattern and the existing direct-fetch style in this project, simple useState accumulation is preferred.

---

## Decision 5 — API endpoint ID

**Decision**: Use endpoint ID `C9D3A7F1` on `API_BASE_URL` (not `MEETINGS_DATA_API_BASE_URL`). Method: GET.

**Rationale**: The curl examples provided in the ticket all use GET with query params, matching the standard search API pattern. The endpoint ID matches the SAL-450 backend story.

---

## Decision 6 — Existing client-side search in MeetingList

**Decision**: The existing client-side text filter in `MeetingList.tsx` (lines 498-509) is **replaced** by the new server-side search. When the search bar is empty (< 2 chars), the default full list is shown without any filtering.

**Rationale**: Having both client-side and server-side search active simultaneously would produce inconsistent results. The new feature supersedes the old inline filter.

---

## Files to Create

| File | Type |
|------|------|
| `src/components/meetings/MeetingSearchBar.tsx` | New component |
| `src/components/meetings/MeetingSearchResultCard.tsx` | New component |
| `src/components/meetings/hooks/useMeetingSearch.ts` | New hook |

## Files to Modify

| File | Change |
|------|--------|
| `src/types/index.ts` | Add `MeetingSearchResult`, `MeetingSearchPagination`, `MeetingSearchFilter`, `MeetingSearchQuery` |
| `src/components/meetings/MeetingList.tsx` | Mount `MeetingSearchBar`, swap accordion view ↔ search results, remove old inline filter |
