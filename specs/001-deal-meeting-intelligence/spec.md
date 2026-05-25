# Feature Specification: Deal Meeting Intelligence — Aggregated Meeting Synthesis on Deal Page

**Feature Branch**: `feature/SAL-317-deal-meeting-intelligence`
**Created**: 2026-05-12
**Status**: Draft
**Jira**: [SAL-317](https://saleslifejira.atlassian.net/browse/SAL-317)
**Input**: User description: "Reuse the existing meeting summary card and synthesis service on the Deal Detail page so sales reps can see a unified Meeting Intelligence section covering themes, pain points, next steps, and stakeholder sentiment across all meetings linked to a deal."

## Clarifications

### Session 2026-05-12

- Q: Where in DealView's layout does the Meeting Intelligence section live? → A: Full-width row directly below DealHeader, above the 3-column grid.
- Q: What header label appears in the card on each page? → A: Title is a prop on `MeetingPreparationCard` — MeetingDetail passes "Meeting Preparation"; DealView passes "Meeting Intelligence".
- Q: How is the synthesis response cached on the Deal page? → A: TanStack Query keyed by `["dealMeetingSynthesis", dealId]` — stale-while-revalidate, refetch on focus + mount-after-stale.
- Q: How do HTTP response codes map to UI states? → A: 2xx + empty `summary` → empty state; 4xx/5xx/network errors (including 404) → inline error state.
- Q: What analytics events fire from this section? → A: Two `trackEvent` calls — `deal_meeting_intelligence_viewed` (impression, once per deal page session) and `deal_meeting_intelligence_expanded` (modal opened).
- Q: Empty-state prompt action — text-only or with CTA? → A: **REVISED** (post-AC audit). Jira AC5 explicitly requires "a prompt to link or record a meeting." Empty state now renders the existing meeting-page copy PLUS a secondary action button. Original /clarify Q3=A (text-only) is superseded.
- Q: AC3 fields — pain points and stakeholder sentiment — are not in the `PrepSummary` shape returned by `B2E4C812`. What now? → A: Ship the 5 sections that `PrepSummary` provides (Overview, Open Action Items, Unanswered Questions, Talking Points, Watch Outs). Flag the missing fields to Amit as a backend follow-up — extending `PrepSummary` is out of scope for this frontend story.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Aggregated Meeting Intelligence on a Deal (Priority: P1)

As a sales representative viewing a Deal Detail page, I want to see a single "Meeting Intelligence" section that synthesizes content from every meeting linked to that deal — covering Overview, Open Action Items, Unanswered Questions, Talking Points, and Watch Outs — so I can absorb the full conversation history at a glance instead of opening each meeting individually.

**Why this priority**: This is the entire feature. Without it, the rep still has to visit each meeting one-by-one to understand the deal's conversation history. P1 because it delivers the core value on its own.

**Independent Test**: Open any Deal Detail page that has one or more meetings whose synthesis is ready. Verify a "Meeting Intelligence" section is visible as a full-width row below `DealHeader` and above the 3-column grid, that it shows a synthesized view across all linked meetings, and that the label reflects the meeting count (e.g. "Based on 4 meetings") when derivable from the response.

**Acceptance Scenarios**:

1. **Given** a deal with three meetings whose synthesis is ready, **When** the user opens the Deal Detail page, **Then** a "Meeting Intelligence" section appears rendering the `PrepSummary` payload from `B2E4C812` and, when a meeting count is derivable from the response, shows a "Based on N meetings" label.
2. **Given** a deal whose synthesis response is non-empty, **When** the user clicks the Maximize icon in the section header, **Then** a Dialog opens showing the full `PrepSummary` sections (same modal experience as the meeting page).
3. **Given** a deal with several meetings, **When** the user scrolls the Deal Detail page, **Then** the Meeting Intelligence section is positioned below the deal metadata header and above the activity timeline.
4. **Given** the synthesis is loading on first page open, **When** the user views the section, **Then** the same skeleton lines used by the meeting page's Meeting Preparation card are displayed.

---

### User Story 2 - Empty State When Synthesis Is Unavailable (Priority: P2)

As a sales rep viewing a deal whose synthesis is empty (no meetings yet, or backend returned no content), I want a clear text-only empty state in the Meeting Intelligence section, so I understand the section's purpose without seeing a blank card.

**Why this priority**: Most active deals will have a synthesis, so P2. But the empty state is essential for new deals and prevents the section from rendering blank or broken.

**Independent Test**: Open a Deal Detail page for a deal whose `B2E4C812` response has an empty `summary` (or all summary arrays are empty). Verify the Meeting Intelligence section displays the same italic muted "No preparation summary available yet." copy that the meeting page uses today.

**Acceptance Scenarios**:

1. **Given** a deal whose synthesis response is empty, **When** the user opens the Deal Detail page, **Then** the Meeting Intelligence section displays the empty-state text "No preparation summary available yet." together with a "Schedule a meeting" button that invokes the Deal page's existing meeting-creation flow.
2. **Given** an empty state is shown, **When** the user clicks "Schedule a meeting", **Then** the existing meeting-creation / log-activity flow on the Deal page opens (no new flow introduced).
3. **Given** an empty state is shown, **When** the synthesis response later becomes non-empty (next page open or revalidation), **Then** the section transitions out of the empty state and renders the populated `PrepSummary`.

---

### User Story 3 - Synthesis Refreshes When Meeting Data Changes (Priority: P2)

As a sales rep who has just completed a new meeting on a deal (or edited an existing meeting summary), I want the Deal page's Meeting Intelligence section to reflect the latest meeting set without me having to hard-refresh the browser, so the deal view stays trustworthy.

**Why this priority**: P2 because the rep can work around stale data with a manual refresh, but freshness is a key acceptance criterion from the ticket.

**Independent Test**: Open the Deal Detail page, then in another tab edit a meeting summary attached to that deal or add a new meeting. Return to the Deal page and trigger the standard data refresh (manual refresh or natural revalidation). Verify the synthesis content and the "Based on N meetings" count update.

**Acceptance Scenarios**:

1. **Given** the Deal page is open with N meetings reflected, **When** a new meeting is added to the deal and the page is refreshed/revalidated, **Then** the section count becomes N+1 and the synthesis reflects the new meeting's content.
2. **Given** a meeting summary attached to the deal has been edited elsewhere, **When** the Deal page revalidates, **Then** the Meeting Intelligence section reflects the updated content.

---

### User Story 4 - Read Access for Any Authorized Deal Viewer (Priority: P3)

As any user with read access to a deal (not just the deal owner), I want to see the Meeting Intelligence section so the same context is available across the team.

**Why this priority**: P3 because access is governed by existing deal-level permissions; this story just confirms the section inherits those rules rather than introducing new gating.

**Independent Test**: Log in as a non-owner who has read access to a deal with meetings and confirm the Meeting Intelligence section renders identically to the owner's view.

**Acceptance Scenarios**:

1. **Given** a user has read access to a deal, **When** they open the Deal Detail page, **Then** the Meeting Intelligence section is visible with the same synthesis a deal owner would see.
2. **Given** a user does not have access to view the deal at all, **When** they attempt to view the Deal page, **Then** the entire page (not just this section) is access-gated by the existing deal permissions and the section question does not arise.

---

### Edge Cases

- **Synthesis service is unavailable / errors out**: Section MUST display a non-blocking error state consistent with how the existing meeting summary card handles fetch failure. The rest of the Deal page MUST continue to render.
- **Mix of completed and not-yet-completed meetings on a deal**: Only meetings whose summaries are ready contribute to the synthesis count and content. In-flight or unsummarized meetings are excluded from both the count and the synthesis body. The label MUST reflect the count of meetings actually included.
- **Very large number of linked meetings (e.g. 30+)**: Section MUST still render without freezing the page; synthesis content remains scannable. If the underlying service caps the number of meetings considered, that cap is honored and the count label reflects only the meetings included.
- **Slow synthesis fetch**: Loading state appears consistently with the existing meeting summary card; the rest of the Deal page is interactive while the section loads.
- **Meeting summary later deleted or unlinked**: After a refresh, the section count decreases and the synthesis no longer reflects that meeting's content.
- **Deal has only future (not-yet-occurred) meetings**: Section behaves as the empty-state case for synthesis purposes — future meetings have no recorded conversation to synthesize. Copy SHOULD orient the user that synthesis appears after meetings happen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a "Meeting Intelligence" section on the Deal Detail page whenever the deal has one or more meetings whose summaries are available.
- **FR-002**: The Meeting Intelligence section MUST present the same five sections the existing Meeting Preparation UI renders today: Overview, Open Action Items (with owner badge + due date), Unanswered Questions, Talking Points, and Watch Outs. **Note (AC3 mapping)**: Jira AC3 lists "key themes, pain points, next steps, stakeholder sentiment." Current mapping: themes ≈ Overview + Talking Points; next steps ≈ Open Action Items; risks ≈ Watch Outs. Pain points and stakeholder sentiment are NOT present in `PrepSummary` and are deferred — a backend follow-up is required to extend `B2E4C812`'s `summary` field. The frontend story ships the 5 sections as-is.
- **FR-003**: The visual presentation of the section MUST be identical to the existing inline "Meeting Preparation" UI in `MeetingDetail.tsx` (the card at lines ~3047–3264, with compact preview + "View full preparation summary…" expanding into a Dialog modal). Since the existing UI is inline JSX (not a standalone component), the implementation MUST first extract it into a reusable component (working name: `MeetingPreparationCard`) used by both `MeetingDetail.tsx` and `DealView.tsx`. The MeetingDetail page MUST behave identically after extraction.
- **FR-004**: The section MUST display a label indicating how many meetings contributed to the synthesis (e.g. "Based on 4 meetings"). The count MUST be derived from the response payload (`data.source` is the assumed source of truth — if `source` is a list of meeting identifiers, its length is the count; if `source` is unsuitable, the label MAY be omitted rather than fabricated). Final mapping is confirmed against the live `B2E4C812` response during implementation.
- **FR-005**: The section MUST be rendered as a **full-width row** directly below the `DealHeader` and **above** the existing 3-column grid (the row containing Deal Health, People You Know, Future Events, Past Activities, etc.). It is the first content card a rep sees after deal metadata.
- **FR-006**: When the synthesis response is **2xx with all summary arrays empty** (no overview / action items / questions / talking points / watch outs), the section MUST render an empty state with: (a) the italic muted "No preparation summary available yet." copy, AND (b) a secondary action button labeled "Schedule a meeting" (or equivalent) that invokes the Deal page's existing meeting-creation / log-activity flow. The button is REQUIRED on the Deal page to satisfy Jira AC5. On the MeetingDetail page, the empty state remains text-only (no button) — preservation of existing meeting-page behavior is enforced via `MeetingPreparationCard`'s `emptyAction` prop (Deal page passes a handler; MeetingDetail does not).
- **FR-007**: The section's content MUST be fetched and cached via TanStack Query, keyed by `["dealMeetingSynthesis", dealId]`. Stale-while-revalidate behavior is required: previously-fetched content is shown immediately on re-entry while the query revalidates in the background; refetch on window focus and on mount-after-stale. No new auto-poll loop is introduced.
- **FR-008**: Access to the section MUST inherit the existing read permissions on the deal — any user who can open the Deal Detail page can see the section.
- **FR-009**: The section MUST be resilient to fetch failures. Any non-2xx response (4xx including 404, 5xx, or a network/abort error) MUST render an inline error state inside the card without breaking the rest of the Deal Detail page. The error state SHOULD include a brief message; a retry affordance is OPTIONAL for this story.
- **FR-010**: The section MUST display a loading state while the synthesis is being fetched on first load.
- **FR-011**: The feature MUST NOT introduce any new AI prompts, summarization models, or summary-editing capabilities. It is a read-only display integration that reuses existing summarization output.
- **FR-012**: System MUST fetch the aggregated synthesis from the existing endpoint `B2E4C812` (GET `{CORE_API_BASE_URL}/B2E4C812?deal_id={dealId}`, `authToken` header). The frontend MUST NOT aggregate client-side; this single API call returns the combined payload for the entire deal.
- **FR-013**: The response shape is the existing `{ status, message, data: { id, version, source, summary: PrepSummary, created_at } }` already consumed today by `MeetingDetail.tsx` for upcoming meetings. `PrepSummary` is `{ overview?, open_action_items?, unanswered_questions?, talking_points?, watch_outs? }`. The new section renders `data.summary` using the extracted `MeetingPreparationCard` component.
- **FR-014**: Loading state, populated state, error state, and empty state on the Deal page MUST be visually identical to the meeting page's current Meeting Preparation card (same skeleton lines, same expand-to-modal interaction, same empty copy).
- **FR-015**: System MUST fire two analytics events via the project's `trackEvent()` helper from `src/utils/tracking.ts`: (1) `deal_meeting_intelligence_viewed` — fires once per deal-page session when the section first renders a non-empty, non-error `PrepSummary`; (2) `deal_meeting_intelligence_expanded` — fires each time the user opens the full-summary Dialog modal from the Deal page. Both events MUST include `dealId` and, when available, the meeting count. These events MUST NOT be fired from MeetingDetail.tsx (which retains whatever tracking it has today).

### Key Entities *(include if feature involves data)*

- **Deal**: An active sales opportunity already visible on the Deal Detail page. Has a stable identifier and a list of associated meetings (past + upcoming).
- **Meeting**: A scheduled or completed sales conversation linked to a deal. Has a stable identifier and, once completed, an associated Meeting Summary.
- **Meeting Preparation Summary (`PrepSummary`)**: The AI-generated synthesis shape already produced today and shown on the meeting page for upcoming/in-progress meetings. Fields: `overview?: string[]`, `open_action_items?: { text; owner: "rep" | "customer"; due_date }[]`, `unanswered_questions?: string[]`, `talking_points?: string[]`, `watch_outs?: string[]`.
- **Deal Meeting Synthesis**: Identical-shape payload (`PrepSummary`) but aggregated across all meetings on a deal. Produced server-side by endpoint `B2E4C812` keyed on `deal_id`.
- **MeetingPreparationCard (new component)**: A standalone component extracted from the inline JSX in `MeetingDetail.tsx`. Accepts `title: string`, `data: PrepSummary | null`, `loading: boolean`, `error?: Error | null`, `meetingCount?: number | null`, `onModalOpen?: () => void`, and `emptyAction?: { label: string; onClick: () => void }`. MeetingDetail passes `title="Meeting Preparation"` (no `emptyAction`); DealView passes `title="Meeting Intelligence"` plus `emptyAction={{ label: "Schedule a meeting", onClick: <opens existing flow> }}`. Used by both pages.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On any Deal Detail page that has at least one completed meeting, the Meeting Intelligence section appears with a non-empty synthesis on first paint within 3 seconds of the rest of the Deal page becoming interactive.
- **SC-002**: Sales reps report being able to understand a deal's full conversation history without opening individual meetings; measured by a >50% reduction in click-throughs from Deal Detail to per-meeting summary view on deals that have 3+ meetings (within the first 30 days of rollout).
- **SC-003**: The section renders correctly (empty state, loading state, populated state, error state) in 100% of manual QA scenarios documented in the test plan.
- **SC-004**: Zero new accessibility regressions on the Deal Detail page after the section is added (WCAG 2.1 AA parity with the rest of the page).
- **SC-005**: Time-to-first-meeting-context for a rep opening a deal page drops from "minutes (visit each meeting)" to "seconds (single scroll)" — verified qualitatively in user feedback during the first sprint after release.

## Assumptions

- The existing inline "Meeting Preparation" UI inside `MeetingDetail.tsx` (lines ~3047–3264) is the visual baseline. Extracting it into a standalone component `MeetingPreparationCard` does not change the meeting page's rendered output.
- The Deal Detail page does NOT need to know the list of meeting IDs — endpoint `B2E4C812` takes only `deal_id` and returns the already-aggregated payload. No new deal-events plumbing is required for the synthesis fetch itself.
- `data.source` in the `B2E4C812` response is assumed to contain enough information to derive a meeting count for the "Based on N meetings" label. If it turns out not to, the label is omitted rather than fabricated — no new endpoints are added just to get a count for this story.
- No new permission model. Read access to the section equals read access to the deal — the underlying deal permission check is the only gate.
- The synthesis is read-only on the Deal page. No edit affordances are exposed.
- The feature is desktop-first like the rest of the Deal Detail page; mobile-specific layout adjustments are out of scope.

## Out of Scope

- Editing meeting summaries from the Deal page.
- Auto-polling or push-based real-time updates of the synthesis. Standard revalidation is sufficient.
- A new AI summarization pipeline. The story explicitly reuses what's already produced.
- Surfacing the same synthesis on Company or Contact pages. (Future story.)
- Exporting / sharing the synthesis externally (e.g. PDF, email). (Future story.)
- Drill-down from the synthesis back to the specific meeting that contributed a given sentence. (Future story.)
