# Feature Specification: My Org Chart — Enrich API Payload with Alumni, Persona, and Role

**Feature Branch**: `001-my-orgchart-payload`
**Created**: 2026-03-27
**Status**: Draft
**Input**: User description: "Pass isAlumni, persona, and role fields to the 3F53259B API endpoint when adding a person to My Org Chart. The backend API was updated to accept these three optional fields. The frontend should read isAlumni from the OrgChartPosition object, and role/persona from the assignments state (via getPersonRole/getPersonPersona) and include them in the POST payload when available."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add person with role and persona to My Org Chart (Priority: P1)

A sales rep is viewing the default org chart for a company. They have already assigned a Buyer Role (e.g., "Champion") and a Persona Type (e.g., "User Persona") to a person. When they click "Add to My Org Chart", the system should include those role and persona assignments in the API call so that My Org Chart captures the full context without the user having to re-assign them afterwards.

**Why this priority**: Core value of this feature — avoids data loss when transitioning a person to My Org Chart.

**Independent Test**: Open the default org chart, assign a role and persona to a person, click "Add to My Org Chart", inspect the network request to `3F53259B` — verify `role` and `persona` fields appear in the payload.

**Acceptance Scenarios**:

1. **Given** a person has role "Champion" and persona "User Persona" assigned, **When** the user clicks "Add to My Org Chart", **Then** the API payload includes `"role": "Champion"` and `"persona": "User Persona"`.
2. **Given** a person has no role or persona assigned, **When** the user clicks "Add to My Org Chart", **Then** the API payload omits both `role` and `persona` fields.

---

### User Story 2 - Preserve alumni status when adding to My Org Chart (Priority: P2)

A sales rep is viewing a person who is marked as an alumni in the default org chart. When they add this person to My Org Chart, the alumni status should be preserved in the API call so that My Org Chart correctly reflects their employment history.

**Why this priority**: Ensures data integrity for alumni contacts — their status should not be silently lost.

**Independent Test**: Mark a person as alumni, click "Add to My Org Chart", inspect the network request — verify `"isAlumni": true` appears in the payload.

**Acceptance Scenarios**:

1. **Given** a person has `isAlumni: true`, **When** the user clicks "Add to My Org Chart", **Then** the API payload includes `"isAlumni": true`.
2. **Given** a person has `isAlumni: false` or alumni status is unset, **When** the user clicks "Add to My Org Chart", **Then** the API payload includes `"isAlumni": false`.

---

### Edge Cases

- What happens when a person has `role: "None"` or `persona: "None"` — these should be treated as unset and omitted from the payload.
- What happens when role/persona return `undefined` — the fields should be omitted entirely (not sent as `undefined` or `null`).
- What happens when `isAlumni` is `undefined` on the person — should default to `false`.
- What happens if the user adds a person to My Org Chart before role/persona are loaded — only currently resolved values are sent; no retry is needed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST include `isAlumni` in the API payload when adding a person to My Org Chart, reading the value from the person's `isAlumni` property; defaulting to `false` when not set.
- **FR-002**: System MUST include `role` in the API payload when the person has a non-empty, non-"None" buyer role assigned.
- **FR-003**: System MUST include `persona` in the API payload when the person has a non-empty, non-"None" persona type assigned.
- **FR-004**: System MUST omit `role` from the payload when no role is assigned or the role value is falsy.
- **FR-005**: System MUST omit `persona` from the payload when no persona is assigned or the persona value is falsy.
- **FR-006**: System MUST read role and persona from the live, current assignments state — not a stale snapshot — to ensure the latest values are included.

### Key Entities

- **OrgChartPosition**: Represents a person node in the org chart; carries `isAlumni`, `id`, and other person attributes.
- **PersonAssignment**: Session-level mapping of a person ID to their current `role` (BuyerRole) and `persona` (PersonaType).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When a person with an assigned role and persona is added to My Org Chart, 100% of those requests include the correct `role` and `persona` values.
- **SC-002**: When a person with `isAlumni: true` is added to My Org Chart, 100% of those requests include `"isAlumni": true`.
- **SC-003**: No additional steps are required after adding a person to My Org Chart to carry over their role and persona — the enriched data is captured in a single action.
- **SC-004**: When a person has no role or persona assigned, the API payload contains neither field — no empty or null values are sent.

## Assumptions

- The backend `3F53259B` endpoint already accepts `isAlumni`, `role`, and `persona` as optional fields — no backend changes are required.
- Role and persona values of `"None"` are treated as absent and omitted from the payload.
- This enrichment applies only to the `handleAddToMyOrgChart` flow (default org chart view). Other `3F53259B` call sites (modal new-person creation, drag-and-drop) do not have role/persona context and are intentionally unchanged.
