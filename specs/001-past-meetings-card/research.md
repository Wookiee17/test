# Research: Add Past Meetings Card to Meeting Detail Page

## Decision 1: Component to Use

**Decision**: Reuse the existing `PastMeetingsCard` component at `src/components/cards/PastMeetingsCard.tsx` with no modifications.

**Rationale**: The component already handles all required functionality — domain-based API fetching, IndexedDB caching via `useContactCardData`, loading states, error states, empty states, meeting click popup (`MeetingDetailsPopup`), and "View All" via `MeetingsModal`. It accepts `domain?: string` and is self-contained.

**Alternatives Considered**: Creating a new meeting-specific past meetings component — rejected because the existing component already satisfies all requirements with its built-in modal/popup handling.

---

## Decision 2: Props to Pass

**Decision**: Pass only `domain={companies[0]?.domain}` — no `onViewAll` or `onMeetingClick` overrides needed.

**Rationale**:
- `onViewAll` is not needed — when omitted, the component internally opens `MeetingsModal` with the domain, which is exactly the right behavior for the meeting detail context (there is no meetings tab to navigate to).
- `onMeetingClick` is not needed — the component internally opens `MeetingDetailsPopup`, which is the correct behavior.

**Alternatives Considered**: Passing custom `onViewAll` to navigate to company page — rejected as it takes the user away from the current meeting context.

---

## Decision 3: Render Gate

**Decision**: Gate the card render with `companies[0]?.domain &&` check.

**Rationale**: `PastMeetingsCard` with `domain={undefined}` would call the API with an empty string, producing invalid requests. The gate prevents rendering when no domain is available.

**Key Finding**: Unlike `ContactPastMeetingsCard`, the `PastMeetingsCard` (company version) does NOT return null on empty — it always renders a card shell (showing "No past meetings found" when empty). This is acceptable behavior in the meeting detail context.

---

## Decision 4: Insertion Points

**Decision**: Add the card in two locations in `MeetingDetail.tsx`:

1. **Location A — Standard view** (~line 3228): After `SoundBitesCard`, alongside `SuccessStoriesCard` and `SoundBitesCard` in the conditional card section gated by `meetingCards`.
2. **Location B — Detail panel** (~line 4110): After the "Success Stories" card block (around line 4110) in the Dialog/slide-over panel view, following the same pattern as `SuccessStoriesCard`.

**Rationale**: Matching the placement pattern of other contextual cards ensures visual consistency across both layout modes.

---

## Decision 5: Import

**Decision**: Import as default import `import PastMeetingsCard from "@/components/cards/PastMeetingsCard"`.

**Rationale**: The component is exported as `export default function PastMeetingsCard`.
