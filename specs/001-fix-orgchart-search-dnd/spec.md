# Feature Specification: Fix Org Chart — Reports To Search & Drag-and-Drop

**Feature Branch**: `001-fix-orgchart-search-dnd`
**Spec Dir**: `specs/001-fix-orgchart-search-dnd`
**Created**: 2026-03-23
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Reports To Search Finds Contacts by Name AND Role/Title (Priority: P1)

When a user opens the "Add/Edit person" dialog in the org chart and types in the "Reports To" search box, the dropdown should show only contacts whose name OR job title/role contains the typed text. Currently the search uses an overly loose fuzzy algorithm and may show irrelevant entries or fail to surface the correct contact when searching by role/title.

**Why this priority**: Users frequently search for a manager by title (e.g., "CEO", "Director") rather than by name. If the search returns wrong results or misses role-based matches, users cannot quickly find and assign the right reporting manager.

**Independent Test**: Open the Add/Edit person dialog on any org chart. Type a partial job title such as "Director" in the Reports To search box. Verify that only people whose name or title contains "Director" appear in the dropdown, and that people with neither "Director" in their name nor title are hidden.

**Acceptance Scenarios**:

1. **Given** the Reports To search box is empty, **When** the user opens the dropdown, **Then** all eligible managers appear in alphabetical order.
2. **Given** the user types a name fragment (e.g., "Sarah"), **When** the dropdown updates, **Then** only contacts whose full name contains "sarah" (case-insensitive) are shown.
3. **Given** the user types a role/title fragment (e.g., "Director"), **When** the dropdown updates, **Then** only contacts whose job title contains "director" (case-insensitive) are shown.
4. **Given** a contact has no job title set, **When** the user types any role fragment, **Then** that contact does not appear as a false positive match.
5. **Given** the user types text that matches both a name and a title, **When** the dropdown updates, **Then** all matching contacts are shown.
6. **Given** the user types text with no matches in either name or title, **When** the dropdown updates, **Then** "No results found" is displayed.

---

### User Story 2 — Drag and Drop onto a Contact Node Reliably Sets the Reporting Manager (Priority: P1)

When a user drags a contact from the contacts panel and drops it onto an existing org chart node (person card), the drop should reliably detect which node was targeted and pre-populate that node as the reporting manager in the confirmation dialog. Currently the detection intermittently fails, showing the confirmation card without a manager pre-selected.

**Why this priority**: Dropping onto a specific person is the primary intent of the DnD interaction. When detection fails, the user must manually select the reporting manager in the confirmation dialog, defeating the purpose of the feature.

**Independent Test**: Open an org chart with multiple people. Drag a contact from the contacts panel and drop it directly on a specific person card. Verify that the confirmation dialog always shows "Add [Contact] under [Target Person]" — repeat 10 times in different screen positions and zoom levels; all 10 should show the correct target.

**Acceptance Scenarios**:

1. **Given** the user drops a contact directly onto a person card, **When** the confirmation dialog appears, **Then** it shows the target person's name as the reporting manager.
2. **Given** the user drops a contact onto the SVG connector line between nodes (not on a card), **When** the confirmation dialog appears, **Then** it shows no pre-selected manager.
3. **Given** the user drops a contact onto an empty area of the chart, **When** the confirmation dialog appears, **Then** it shows no pre-selected manager.
4. **Given** the chart is panned or zoomed, **When** the user drops a contact onto a person card, **Then** the target detection still correctly identifies the card.
5. **Given** a previous drop confirmation card is dismissed and the user starts a new drag-and-drop, **When** the new drop fires, **Then** the detection works correctly without interference from prior state.

---

### Edge Cases

- Contact dragged to a node where the cursor lands on a child element (avatar, name text, icon): target detection must still identify the parent node card.
- Chart zoomed to minimum or maximum: drop coordinates must still map correctly to the target node.
- Contact already in the org chart: the existing duplicate-prevention toast fires before target detection runs — no regression.
- Rapid successive drops (user drops before dismissing the confirmation card): only one confirmation card visible at a time.

---

## Requirements *(mandatory)*

### Functional Requirements

**Reports To Search:**

- **FR-001**: The Reports To dropdown search MUST filter contacts by a case-insensitive substring match against the contact's full name.
- **FR-002**: The Reports To dropdown search MUST also filter contacts by a case-insensitive substring match against the contact's job title/role.
- **FR-003**: A contact with no job title MUST NOT appear as a false positive when the user types a role/title search term.
- **FR-004**: The filter MUST be an OR match — a contact appears if the search term matches the name OR the title (not required to match both).
- **FR-005**: Contacts that match neither name nor title MUST be hidden from the dropdown while the search term is active.

**Drag and Drop:**

- **FR-006**: When a contact is dropped onto an org chart person card, the confirmation dialog MUST always pre-populate the dropped-on person as the reporting manager.
- **FR-007**: The target node detection MUST work correctly regardless of chart pan position or zoom level.
- **FR-008**: The target node detection MUST correctly identify the person card even when the drop coordinates land on a child element within the card (avatar, name text, title text, icons).
- **FR-009**: When a drop lands on an SVG connector line or empty chart background, no manager should be pre-selected in the confirmation dialog.
- **FR-010**: The existing duplicate-check (contact already in chart) MUST continue to work before any target detection runs.

### Key Entities

- **Reports To Dropdown**: A searchable combobox in the Add/Edit person dialog showing all eligible org chart members as potential managers.
- **Org Chart Node**: A person card in the chart canvas, identified by a stable node identifier used to look up the person data.
- **Drop Confirmation Card**: A floating dialog that appears after a DnD drop, showing the dragged contact and the optionally pre-selected target manager.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Searching by a role/title fragment (e.g., "CEO", "Director") in the Reports To dropdown returns only contacts whose title matches — zero false positives.
- **SC-002**: Searching by a name fragment returns all matching contacts and hides all non-matching contacts — 100% precision and recall.
- **SC-003**: Dropping a contact onto a person card correctly identifies that card as the target manager in 10 out of 10 consecutive attempts across different zoom/pan states.
- **SC-004**: No regression in existing Reports To filtering (ancestor hiding, self-exclusion, descendant exclusion) — all prior acceptance scenarios continue to pass.

---

## Assumptions

- The `manager.title` field may be `undefined` or empty string for some contacts; the fix handles this without treating "undefined" as a searchable token.
- Org chart node cards have a stable DOM identifier for lookup purposes.
- No API changes are required; both fixes are purely client-side.
- The existing DropConfirmCard UI and API POST flow do not need to change.
- The existing ancestor/descendant filtering logic in the Reports To dropdown is correct and must not be altered.
