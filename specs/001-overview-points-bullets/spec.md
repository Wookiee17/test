# Feature Specification: Show Overview Points as Bullet List

**Feature Branch**: `001-overview-points-bullets`
**Created**: 2026-04-28
**Status**: Draft
**Input**: User description: "Show overview_points as bullet list in Meeting Overview section — API endpoint now returns overview_points: string[] alongside existing overview: string. When overview_points is present and non-empty, replace paragraph with bullet list. Fall back to overview paragraph if overview_points absent or empty."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Meeting Overview as Bullet Points (Priority: P1)

A sales rep opens a meeting and navigates to the Meeting Summary card. Instead of reading a dense paragraph for the Meeting Overview, they see a clean bullet list where each point describes a key aspect of the meeting at a glance.

**Why this priority**: This is the core change — replacing the paragraph with a bullet list improves scannability and reduces time to comprehend the meeting context.

**Independent Test**: Open any meeting that has `overview_points` data returned from the API. The Meeting Overview section should render a bullet list instead of a paragraph.

**Acceptance Scenarios**:

1. **Given** a meeting summary is loaded and the API returns `overview_points` with one or more items, **When** the user views the Meeting Summary card, **Then** the Meeting Overview section displays each item as a separate bullet point.
2. **Given** a meeting summary is loaded and the API returns `overview_points` as a non-empty array, **When** the user expands the Meeting Summary card to full-screen dialog, **Then** the bullet list also renders correctly in the expanded view.

---

### User Story 2 - Fallback to Paragraph When No Bullet Points Available (Priority: P2)

A sales rep opens an older meeting whose summary was generated before `overview_points` was introduced. The overview still displays correctly as a paragraph, ensuring no regression.

**Why this priority**: Backward compatibility is essential — not all meetings will have `overview_points` populated, and the UI must not break for those.

**Independent Test**: Open a meeting where the API returns only `overview` (no `overview_points` field). The Meeting Overview section should display the existing paragraph text unchanged.

**Acceptance Scenarios**:

1. **Given** a meeting summary is loaded and `overview_points` is absent or an empty array, **When** the user views the Meeting Summary card, **Then** the Meeting Overview section displays the `overview` string as a paragraph (existing behavior).
2. **Given** a meeting summary where both `overview_points` and `overview` are absent, **When** the user views the Meeting Summary card, **Then** the Meeting Overview section is hidden entirely (existing behavior).

---

### Edge Cases

- What happens when `overview_points` is an empty array `[]`? → Fall back to `overview` paragraph.
- What happens when a bullet point string is very long (200+ characters)? → Text wraps naturally within the bullet item.
- What happens when `overview_points` contains only one item? → Render as a single bullet point (not a paragraph).
- What happens in the expanded dialog view? → Same rendering logic applies as in the card view.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When the meeting summary data includes `overview_points` as a non-empty array, the Meeting Overview section MUST display each item as a separate bullet point.
- **FR-002**: When `overview_points` is absent or empty, the Meeting Overview section MUST fall back to displaying the `overview` string as a paragraph.
- **FR-003**: When both `overview_points` and `overview` are absent or empty, the Meeting Overview section MUST be hidden entirely.
- **FR-004**: The bullet list rendering MUST be consistent in both the card view (scrollable) and the expanded full-screen dialog view.
- **FR-005**: The data model MUST accept `overview_points` as an optional array of strings alongside the existing `overview` string field.

### Key Entities

- **MeetingSummaryData**: The meeting summary data object. Gains an optional `overview_points` field (array of strings) alongside the existing `overview` string field.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users viewing a meeting with `overview_points` data see a bullet list in the Meeting Overview section — zero cases of paragraph display when bullet data is available.
- **SC-002**: Users viewing meetings without `overview_points` continue to see the overview paragraph with no visual regression.
- **SC-003**: The bullet list is readable and scannable — each point is visually distinct and consistent with the existing bullet style used elsewhere in the summary card (e.g., Key Takeaways, Topics Discussed).
- **SC-004**: No existing meeting summary functionality is broken by this change.
