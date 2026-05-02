# Feature Specification: Meeting Summary — Show All Missing Fields

**Feature Branch**: `001-summary-missing-fields`
**Created**: 2026-05-02
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Demo Highlights (Priority: P1)

A sales rep opens the meeting summary card after a demo call and wants to see what demo moments stood out to the prospect. The card currently omits the "Demo Highlights" section entirely, leaving the rep without this insight.

**Why this priority**: Demo highlights are high-signal data — they tell the rep exactly what resonated with the prospect and should inform the follow-up message. Missing this data directly reduces the value of the summary.

**Independent Test**: Open a meeting summary for a call that has `meeting_demo_highlights` in the API response. The section should appear in the card with each highlight as a bullet.

**Acceptance Scenarios**:

1. **Given** a meeting summary with `meeting_demo_highlights` containing entries, **When** the user views the meeting summary card, **Then** a "Demo Highlights" section appears with each highlight displayed as a bullet point.
2. **Given** a meeting summary where `meeting_demo_highlights` is empty or absent, **When** the user views the card, **Then** no "Demo Highlights" section is rendered.

---

### User Story 2 — View Attendee Reactions (Priority: P1)

A sales rep wants to know what the prospect liked and what concerns they raised during the meeting. The `attendee_initial_reaction` field contains this split view but is not currently shown anywhere in the card.

**Why this priority**: Knowing what resonated vs. what caused hesitation is critical for crafting the next step — objection handling, follow-up emphasis, or deal qualification.

**Independent Test**: Open a meeting summary for a call that has `attendee_initial_reaction` populated. The section should show two groups: "Liked Most" and "Concerns".

**Acceptance Scenarios**:

1. **Given** a meeting with `attendee_initial_reaction.liked_most` and `attendee_initial_reaction.concerns` both populated, **When** the user views the summary card, **Then** an "Attendee Reactions" section shows both sub-lists clearly labelled.
2. **Given** only one sub-list is populated (e.g. `liked_most` has items but `concerns` is empty), **When** the user views the card, **Then** only the populated sub-list renders; the empty one is omitted.
3. **Given** both sub-lists are empty, **When** the user views the card, **Then** the "Attendee Reactions" section is not rendered at all.

---

### User Story 3 — View Attendee Feedback (Priority: P2)

A sales rep wants to read any general feedback comments collected from the meeting. The `feedback` field contains these observations but is not currently displayed.

**Why this priority**: General feedback provides qualitative context beyond structured fields — it captures nuanced reactions that don't fit neatly into other categories.

**Independent Test**: Open a meeting summary for a call that has `feedback` populated. The section should appear with each feedback item as a bullet.

**Acceptance Scenarios**:

1. **Given** a meeting summary with `feedback` containing one or more entries, **When** the user views the summary card, **Then** a "Feedback" section appears listing each item.
2. **Given** `feedback` is empty or absent, **When** the user views the card, **Then** no "Feedback" section is rendered.

---

### Edge Cases

- What happens when all three new fields are absent from the API response at the same time? → None of the three new sections render; all existing sections remain unaffected.
- What if a field array contains a single empty string `[""]`? → Treat as empty; do not render the section.
- What if `attendee_initial_reaction` object exists but both `liked_most` and `concerns` are empty arrays? → Do not render the section.
- What if the card is in loading state? → New sections follow the same loading behaviour as existing sections (handled by the parent `loading` prop; no extra loading state needed).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The meeting summary card MUST display a "Demo Highlights" section when `meeting_demo_highlights` contains one or more non-empty items, rendering each as a bullet point.
- **FR-002**: The meeting summary card MUST display an "Attendee Reactions" section when `attendee_initial_reaction` contains at least one non-empty item in `liked_most` or `concerns`.
- **FR-003**: The "Attendee Reactions" section MUST show "Liked Most" and "Concerns" as two visually distinct sub-groups, following the existing two-column pattern used for Pain Points & Outcomes.
- **FR-004**: The meeting summary card MUST display a "Feedback" section when `feedback` contains one or more non-empty items, rendering each as a bullet point.
- **FR-005**: All three new sections MUST be conditionally rendered — they MUST NOT appear when their data is empty or absent.
- **FR-006**: New sections MUST follow the existing visual pattern: Lucide icon + section heading + indented content area.
- **FR-007**: The expanded dialog view MUST also render all three new sections, since it reuses the same `SummaryContent` sub-component.
- **FR-008**: No new TypeScript types, files, routes, or context providers are required — all types already exist in `src/types/index.ts`.

### Key Entities

- **MeetingSummaryData**: The existing data shape returned by the meeting summary API. Three fields from this type are currently unrendered: `meeting_demo_highlights`, `attendee_initial_reaction`, and `feedback`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of API fields defined in `MeetingSummaryData` are rendered in the card when their data is non-empty — verified by visual inspection against the real API response provided.
- **SC-002**: No regression in existing sections — all previously displayed fields continue to render correctly after the change.
- **SC-003**: The three new sections are absent from the UI when their data is empty — verified by testing with a response that omits those fields.
- **SC-004**: The expanded dialog view shows the same three new sections as the inline card view.

## Assumptions

- `meeting_demo_highlights`, `attendee_initial_reaction`, and `feedback` may be empty arrays/objects but not `undefined` in normal API responses; the component will guard against both.
- Placement order for new sections: **Demo Highlights** after Key Takeaways, **Attendee Reactions** after Demo Highlights, **Feedback** after Attendee Reactions — grouping attendee-experience data together logically.
- No RBAC gating is needed for these fields; they follow the same access rules as all other summary data.
