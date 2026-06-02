# Research: Contact Past Meetings Tabular View

## Decision 1: Component Reuse Strategy

**Decision**: Reuse `TimelineList` from `src/components/deal/ActivityDrawer.tsx` with a `Meeting` → `ContactTimelineItem` adapter function.

**Rationale**: `TimelineList` is already rendering correctly in the deal page with the exact visual style required. Reusing it guarantees pixel-perfect consistency with zero style maintenance overhead. The adapter pattern is a thin mapping layer with no side effects.

**Alternatives considered**:
- Replicate timeline HTML/CSS inline in `ContactPastMeetingsCard` — rejected because it creates style drift risk and duplicate maintenance burden.

---

## Decision 2: Meeting → ContactTimelineItem Mapping

**Decision**: Map `Meeting` to `ContactTimelineItem` as follows:

| Meeting field | ContactTimelineItem field | Notes |
|---------------|--------------------------|-------|
| `meeting.id` | `id` | Direct map |
| `"meetings"` | `type` | Hardcoded ActivityType |
| `new Date(meeting.start).getTime()` | `timestamp` | Unix ms |
| `meeting.subject` | `subject` | Direct map |
| attendee count string | `preview` | e.g. "3 attendees" |
| organizer name or first attendee | `fromName` | Optional display |
| `meeting.eventid` | `providerId` | Optional |

**Rationale**: All required fields for `TimelineList` display are covered. `preview` (attendee count) and `fromName` are optional — `TimelineList` renders gracefully when absent.

---

## Decision 3: CRM Meeting Guard

**Decision**: Skip navigation for meetings where `id.startsWith("CRM:")` — same guard used in `DealView.tsx:950`.

**Rationale**: CRM-sourced meetings may not have a corresponding `/m/:id` route. Silently ignoring the click (no navigation, no error) is consistent with Deal page behavior.

---

## Decision 4: Show More Trigger Condition

**Decision**: Show the "View All Meetings" button when `hasMore === true` (from API). The API already returns `pageSize=3` for the inline fetch — if there are more, `hasMore` will be true.

**Rationale**: The existing `hasMore` flag from the API response is the source of truth. No need to also count local items since the API controls pagination.
