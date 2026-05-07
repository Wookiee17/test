# Feature Specification: Deal Page Past Activities — Provider Icon on Hover

**Feature Branch**: `001-activity-provider-icon`
**Created**: 2026-05-04
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Provider Badge Visible on Hover (Priority: P1)

A sales rep is reviewing past activities on a deal page. When they hover over any activity item, a small provider indicator badge appears on the activity icon, giving them immediate context about which integration or calendar provider the activity came from — without cluttering the default view.

**Why this priority**: This is the core deliverable. All other stories depend on this working correctly.

**Independent Test**: Can be fully tested by hovering over a past activity item that has a `providerId` and verifying the badge appears, then moving the cursor away and verifying it disappears.

**Acceptance Scenarios**:

1. **Given** an activity item in the timeline has a `providerId` value, **When** the user hovers over that activity row, **Then** a small provider badge icon appears on or adjacent to the activity icon circle.
2. **Given** the user is hovering over an activity row with a provider badge visible, **When** the user moves the cursor away, **Then** the provider badge disappears and the activity icon returns to its normal state.
3. **Given** an activity item with a `providerId`, **When** the badge is visible on hover, **Then** hovering over the badge shows a tooltip displaying the `providerId` value.

---

### User Story 2 - No Badge When Provider ID Is Absent (Priority: P2)

When an activity item does not have a `providerId` (e.g., CRM-sourced activities), the activity icon behaves exactly as before — no badge, no tooltip, no visual change on hover.

**Why this priority**: Ensures backward compatibility and prevents visual noise for activities that don't have a provider association.

**Independent Test**: Can be tested by hovering over a CRM activity (no `providerId`) and verifying no badge appears.

**Acceptance Scenarios**:

1. **Given** an activity item with no `providerId` (field is null, undefined, or empty string), **When** the user hovers over that activity row, **Then** no provider badge appears.
2. **Given** a mix of activities — some with `providerId`, some without — **When** the user scans the timeline, **Then** only activities with a `providerId` show the badge on hover; others are unaffected.

---

### User Story 3 - Provider Icon in Full Modal (Priority: P3)

The same hover provider badge behaviour works consistently in the full-screen Past Activities modal, not just in the inline card on the deal page.

**Why this priority**: Consistency across surfaces matters, but the modal is secondary to the inline card. Users access the modal less frequently.

**Independent Test**: Can be tested by opening the full modal from the deal page and hovering over activity items to verify badge behaviour matches the inline card.

**Acceptance Scenarios**:

1. **Given** the user has opened the full Past Activities modal, **When** they hover over an activity item with a `providerId`, **Then** the provider badge appears — identical in appearance and behaviour to the inline card.

---

### Edge Cases

- What happens when `providerId` is an empty string (`""`) rather than null/undefined? → Treat as absent; no badge shown.
- What if the tooltip text (full UUID, 36 characters) is too long for the tooltip container? → UUID must display without truncation; single-line is acceptable.
- What if many activity items are hovered over rapidly in succession? → Badge appears/disappears immediately on pointer enter/leave; no animation delay required.
- What if the activity icon circle is small on certain screen sizes? → Badge is sized proportionally (small overlay) and must not push other elements out of position.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The data layer MUST include the `providerId` field from the raw API response in the activity item data model so it is available to the rendering layer.
- **FR-002**: The activity timeline MUST display a small visual provider badge on an activity item's icon area when the user's pointer enters that item's row, if and only if the item carries a non-empty `providerId`.
- **FR-003**: The provider badge MUST use a generic "integration/provider" icon (e.g., a plug or link symbol) that is visually distinct from the activity type icon already displayed.
- **FR-004**: The provider badge MUST show a tooltip containing the full `providerId` value when the user hovers over it.
- **FR-005**: Activity items without a `providerId` (null, undefined, or empty string) MUST NOT display any provider badge or provider-related change on hover.
- **FR-006**: The provider badge behaviour MUST be consistent across both the inline Past Activities card on the deal page and the full-screen Past Activities modal.
- **FR-007**: Adding the provider badge MUST NOT alter the existing layout, spacing, or click behaviour of activity items — the badge is a pure additive overlay.

### Key Entities

- **Activity Item**: A single entry in the past activities timeline. Attributes relevant to this feature: `id`, `providerId` (UUID string, optional).
- **Provider Badge**: A hover-only visual overlay on the activity icon. Attributes: icon (generic plug/link), tooltip text (the `providerId` string), visible only when `providerId` is non-empty and pointer is over the row.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every activity item with a `providerId`, the provider badge appears within one rendering cycle of the pointer entering the row — no perceptible delay.
- **SC-002**: For activity items without a `providerId`, zero provider-related visual changes occur on hover — indistinguishable from current behaviour.
- **SC-003**: The provider badge tooltip correctly displays the full, untruncated `providerId` string for 100% of items that have one.
- **SC-004**: The visual layout of activity items (icon, timestamp, subject, preview text) is unchanged when the badge is not displayed — no layout shift introduced by this feature.
- **SC-005**: Provider badge hover behaviour is functionally identical in both the inline deal page card and the full-screen modal.

## Assumptions

- The `providerId` field is a UUID string when present, and null or absent from the response when not applicable. An empty string is treated the same as absent.
- No provider display name or logo URL is available from the API — only the UUID. The badge therefore uses a generic icon rather than a provider-specific logo.
- No new API calls are required; `providerId` is already included in the existing activity list endpoint response.
- This feature applies to the deal page Past Activities only (not to contact or company timeline views) in this iteration.
- Hover (pointer enter/leave) is the only required trigger — no click, keyboard focus, or mobile tap behaviour is required.
