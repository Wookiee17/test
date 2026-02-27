# Research: Email Infinite Scroll Pagination

**Date**: 2026-02-27 | **Feature**: 1888-email-infinite-scroll

---

## Decision 1: State Management Approach

**Decision**: Plain `useState` + `useRef` + module-level cache Map (no TanStack Query)

**Rationale**: Both `ContactEmailsCard` and `CompanyEmailsCard` already use plain `useEffect`/`useState`. Introducing `useInfiniteQuery` would require adding a `QueryClientProvider` ancestor if one doesn't already wrap these cards, and would diverge from the co-located, self-contained pattern the project uses for card components. The spec's original mention of `useInfiniteQuery` was in the user's initial description (not in the finalized spec), so the plan is free to choose the simpler implementation.

**Alternatives considered**:
- TanStack Query `useInfiniteQuery`: More powerful caching and devtools, but adds coupling to QueryClient context which may not wrap these cards. Over-engineered for 2 components.
- React Context pagination store: Creates a new global context, violating CLAUDE.md "don't create new Context providers unless absolutely necessary".
- `sessionStorage` cache: Handles page refreshes, but serializing arrays adds complexity. Module-level Map is sufficient for within-session caching.

---

## Decision 2: Scroll Detection Mechanism

**Decision**: Native `scroll` event listener on the scroll container `div` via `useRef`

**Rationale**: The scroll container is a fixed-height `div` with `overflow-y: auto`, not the window. `IntersectionObserver` with a sentinel element at the bottom would also work but requires an extra DOM node and is slightly more complex. The native scroll approach is simpler and directly measurable: `scrollTop + clientHeight >= scrollHeight - THRESHOLD`.

**Threshold**: 80px (spec FR-003). This triggers loading slightly before the user reaches the absolute bottom, providing a smoother experience.

**Alternatives considered**:
- `IntersectionObserver` with sentinel div: Clean API, no polling, but extra DOM node and slightly more code.
- `react-intersection-observer` library: Would add a new npm dependency — violates YAGNI.
- Window scroll listener: Incorrect — the scroll container is the card div, not window.

---

## Decision 3: Session Cache Strategy

**Decision**: Module-level `Map` constant per card file, keyed by a stable string derived from props

**Rationale**: Module-level constants persist for the browser tab session (survive React remounts) but reset on full page reload. This precisely matches FR-009 ("within the same session"). Zero dependencies, zero complexity.

**Cache key design**:
- `ContactEmailsCard`: `${contactEmail}|${sortedAdditionalEmails.join(",")}`
- `CompanyEmailsCard`: `domain`

**Cache entry shape**:
```typescript
type CacheEntry = {
  emails: RawEmail[];
  page: number;        // next page to fetch (current loaded up to page-1)
  hasMore: boolean;
};
```

**Cache invalidation**: Cache is not explicitly invalidated. If the prop (email/domain) changes, the component resets and a new cache key is used. Old entries remain in the Map but are small (arrays of email objects already in memory) and are naturally GC'd if the Map is ever cleared.

**Alternatives considered**:
- `sessionStorage`: Handles page refreshes but requires JSON serialisation of large email arrays. Not worth the complexity.
- `localStorage`: Persists across sessions — too aggressive for email data that should stay fresh.
- No caching (re-fetch on every mount): Simpler but violates FR-009.

---

## Decision 4: Deduplication Strategy

**Decision**: Deduplicate by `id` field before appending each page to `allEmails`

**Rationale**: The API confirmed `id` is present on all emails. Deduplication is O(n) using a `Set<string>` of seen IDs. Applied on every page append to catch any overlapping IDs between pages.

**Implementation**:
```typescript
const seenIds = new Set(allEmails.map(e => String(e.id)));
const newUnique = incoming.filter(e => !seenIds.has(String(e.id)));
setAllEmails(prev => [...prev, ...newUnique]);
```

---

## Decision 5: Error Handling on Subsequent Pages

**Decision**: Show an inline "Failed to load more — Retry" message at the bottom of the list; do NOT clear already-loaded emails

**Rationale**: The user has already seen page 1. Clearing all loaded emails on a page 2 error would be disruptive. The spec (FR-007, SC-006) explicitly requires a retry without full card reload. Keeping loaded emails intact and adding an error/retry footer is the least destructive behaviour.

**Page decrement on error**: When a page fetch fails, `page` state is NOT incremented, so retry naturally re-fetches the same page number.
