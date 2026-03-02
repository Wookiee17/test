# Research: Fix Contact By Stage Filter — Activity-Based Color Mapping

**Branch**: `001-fix-stage-filter` | **Date**: 2026-03-02

## Decision 1: Root Cause

**Decision**: The stage filter currently calls a backend API endpoint (`/DFE44EAD?stage=green/yellow/red`) which filters contacts by `outreachCooldown` date (future/today/overdue). This is unrelated to `lastActivityTime.lastTime`. The backend endpoint returns wrong/empty results for Yellow because very few contacts have `outreachCooldown` set to exactly today's date.

**Rationale**: Confirmed by tracing `handleContactStageFilterChange` → `fetchContactsByStage` → API call with stage param → `setContacts(filtered)`. The `lastActivityTime` field is available in the response but is never used for filtering.

**Alternatives considered**:
- Fix the backend endpoint: Out of scope — user explicitly requested client-side filtering.
- Add a new backend endpoint: Unnecessary complexity; client already has all contact data.

---

## Decision 2: Filter Architecture — Client-Side on Loaded Contacts

**Decision**: Apply the stage filter as a client-side derived computation over the existing `contacts` state in Dashboard.tsx. A helper function computes each contact's activity stage from `lastActivityTime.lastTime` and the contacts array is filtered before being passed to ContactListSimple.

**Rationale**:
- `contacts` state already contains all loaded contacts with `lastActivityTime` populated.
- No additional API call is needed — filtering is instantaneous.
- Consistent with user's explicit requirement ("client-side against already-fetched contact list").
- Pagination "load more" continues using the regular contacts API; all loaded pages are filtered in-memory.

**Alternatives considered**:
- Filter inside ContactListSimple: Would require passing filter state down as prop and cluttering the display component with business logic. Dashboard is a cleaner location since it owns the contacts state.

---

## Decision 3: Threshold Values

**Decision**:
- **Green**: `differenceInDays(now, lastTime) < 3` (strictly less than 3 days)
- **Yellow**: `differenceInDays(now, lastTime) >= 3 && differenceInDays(now, lastTime) <= 14`
- **Red**: `differenceInDays(now, lastTime) > 14` OR `lastTime` is null/absent

**Rationale**: Directly from spec FR-001, FR-002, FR-003. Uses `differenceInDays` from `date-fns`, which is already imported and used in ContactListSimple.tsx (`getInteractionRecencyColor` already uses it).

**Note**: The existing `getInteractionRecencyColor` function uses a 7-day yellow threshold. This will be updated to 14 days to align with the stage filter.

---

## Decision 4: Contact Card Color Dot Update

**Decision**: Update `getStageIndicator()` in ContactListSimple.tsx to derive color from `lastActivityTime.lastTime` unconditionally (both when a filter is active and when it is not), replacing the current `outreachCooldown`-based logic.

**Rationale**: FR-006 requires the dot to consistently reflect the same activity-recency logic as the filter. This removes the inconsistency where all dots showed the same color when a filter was active.

**Status titles**: Updated from "Future/Due Today/Overdue" (outreach-based) to "Active/Warm/Cold" (activity-based).

---

## Decision 5: Files Changed

| File | Change |
|------|--------|
| `src/pages/Dashboard.tsx` | Add `getContactActivityStage()` helper; add `stageFilteredContacts` derived value; remove `fetchContactsByStage` calls from filter handler, load-more, and refresh; pass `stageFilteredContacts` to ContactListSimple |
| `src/components/contact/ContactListSimple.tsx` | Update `getStageIndicator()` to use `lastActivityTime.lastTime`; update `getInteractionRecencyColor()` threshold from 7→14 days |

No other files need changes. No new dependencies required.
