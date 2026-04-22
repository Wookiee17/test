# Feature Specification: Admin Configuration — Objection Handling Guidance

**Feature Branch**: `001-objection-handling-admin`
**Jira**: SAL-124
**Created**: 2026-04-22
**Status**: Draft
**Input**: SAL-124: Admin Configuration — Objection Handling Guidance

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Create Objection Category (Priority: P1)

A sales enablement admin navigates to the Objection Handling admin section, clicks "Add", fills in a display label (e.g., "Pricing Objection"), enters trigger phrases and intent signals, fills in all guidance fields (recommended response, talk track, proof points, suggested follow-up questions), sets detection sensitivity to Strict or Broad, previews the rep guidance card, and saves. The new category appears in the list immediately and goes live within 5 minutes.

**Why this priority**: Core CRUD creation is the foundation of the feature — no guidance can exist without it.

**Independent Test**: Can be tested by creating a new objection category end-to-end and verifying it appears in the list with correct data.

**Acceptance Scenarios**:

1. **Given** the admin is on the Objection Handling list page, **When** they click "Add", fill all required fields, and save, **Then** the new category appears in the list with the correct label, sensitivity level, and Active status.
2. **Given** the admin fills all fields but omits trigger phrases, **When** they attempt to save, **Then** the save is blocked with a clear error message and no data is submitted until at least one trigger phrase is added.
3. **Given** the admin fills trigger phrases but leaves all guidance content fields empty, **When** they attempt to save, **Then** the save is blocked with a clear error message and no data is submitted until at least one guidance field is populated.
4. **Given** the admin has filled all required fields, **When** they click "Preview", **Then** a preview panel renders the exact rep guidance card layout that reps will see during a live call.

---

### User Story 2 — Edit Objection Category (Priority: P2)

An admin selects an existing objection category from the list and clicks the edit action. They update one or more fields (label, trigger phrases, guidance content, or sensitivity level) and save. The updated guidance propagates to the live system within 5 minutes. A new version record is created capturing the editor's name and the timestamp of the change.

**Why this priority**: Guidance must stay current as messaging evolves — reliable propagation and audit trail are critical for admin trust.

**Independent Test**: Can be tested by editing an existing category, saving, and verifying the updated data and version history entry.

**Acceptance Scenarios**:

1. **Given** an existing active objection category, **When** the admin edits any field and saves, **Then** the updated content is reflected in the list and a version history entry is added with the editor's display name and timestamp.
2. **Given** the admin edits a category and removes all trigger phrases, **When** they attempt to save, **Then** the save is blocked with a clear error message until at least one trigger phrase is restored.
3. **Given** the admin is editing a category with unsaved changes, **When** they click "Preview", **Then** the preview reflects the current unsaved edits, not the previously saved state.

---

### User Story 3 — Deactivate and Reactivate Objection Category (Priority: P3)

An admin selects an active category and deactivates it. The category remains in the list with an "Inactive" badge and is no longer served to reps during live calls. The admin can reactivate it at any time to restore it to active use.

**Why this priority**: Non-destructive deactivation prevents data loss while giving admins full control over which objections are active.

**Independent Test**: Can be tested by deactivating a category and verifying it shows the "Inactive" badge, then reactivating and verifying it returns to Active status.

**Acceptance Scenarios**:

1. **Given** an active objection category, **When** the admin clicks "Deactivate" and confirms, **Then** the category is marked Inactive in the list and excluded from live call inference.
2. **Given** an inactive objection category, **When** the admin clicks "Reactivate", **Then** the category returns to Active status and is included in live call inference within 5 minutes.
3. **Given** any number of deactivated categories, **When** the admin views the list, **Then** all inactive categories remain visible and clearly marked with an "Inactive" badge.

---

### User Story 4 — Detection Sensitivity Configuration (Priority: P4)

An admin sets the detection sensitivity level (Strict or Broad) when creating or editing an objection category. An inline tooltip on the sensitivity control explains the trade-off so the admin can make an informed choice.

**Why this priority**: Sensitivity directly controls the precision/recall trade-off that determines whether reps see too many or too few objection alerts — a misconfigured sensitivity erodes rep trust.

**Independent Test**: Can be tested by setting each sensitivity level, confirming the tooltip renders, and verifying the setting is saved and displayed correctly.

**Acceptance Scenarios**:

1. **Given** the admin is creating or editing a category, **When** they focus or hover on the sensitivity toggle, **Then** an inline tooltip appears explaining: Strict = keyword match only (fewer false positives); Broad = NLP intent-based (wider coverage, higher false positive risk).
2. **Given** sensitivity is set to Strict, **When** the category is saved, **Then** the sensitivity level is stored, displayed in the list row, and passed to the inference layer at session start.
3. **Given** sensitivity is set to Broad, **When** the category is saved, **Then** the Broad setting is stored and the inference layer uses NLP intent-based matching for this category.

---

### Edge Cases

- What happens when an admin saves a category with duplicate trigger phrases already present in another active category?
- Duplicate labels: save is blocked with an inline error ("A category with this label already exists"); admin must choose a unique label before saving.
- Unsaved changes navigation: a custom in-app modal ("You have unsaved changes. Leave or Stay?") is shown when the admin navigates away with unsaved edits; confirming "Leave" discards changes.
- How does the list behave when there are many objection categories (pagination or infinite scroll)?
- What happens when a user with insufficient RBAC permissions accesses the Objection Handling admin URL directly?
- Concurrent edits: last-write-wins — the most recently saved version is persisted; both saves are recorded in version history with their respective editor names and timestamps.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Admins MUST be able to create an objection category with: display label, trigger phrases, intent signals, recommended response, talk track, proof points, and suggested follow-up questions.
- **FR-002**: Admins MUST be able to edit any existing objection category; all fields MUST be editable.
- **FR-003**: Changes to objection categories MUST propagate to the live inference system within 5 minutes of saving.
- **FR-004**: Admins MUST be able to deactivate an objection category without deleting it; deactivated categories MUST remain visible and reactivatable.
- **FR-005**: Admins MUST be able to set a detection sensitivity level (Strict or Broad) per objection category.
- **FR-006**: The sensitivity control MUST display an inline tooltip explaining the Strict vs Broad trade-off in plain language.
- **FR-007**: A preview mode MUST render the exact rep guidance card layout as it will appear during a live call.
- **FR-008**: All create and edit actions MUST be version-controlled, recording the editor's display name and the UTC timestamp of each change. Version history MUST be displayed to admins in a collapsible read-only section at the bottom of the edit view, collapsed by default.
- **FR-016**: When the admin attempts to navigate away from the create or edit form with unsaved changes, the system MUST display a custom in-app modal ("You have unsaved changes. Leave or Stay?"); selecting "Leave" discards all unsaved changes.
- **FR-015**: Category display labels MUST be unique — the system MUST block save with an inline error if an existing category (active or inactive) already uses the same label.
- **FR-009**: The system MUST prevent saving a category that has no trigger phrases — the Save action is disabled or blocked with a clear error message until at least one trigger phrase is added.
- **FR-010**: The system MUST prevent saving a category where all guidance content fields are empty — the Save action is disabled or blocked with a clear error message until at least one guidance field is populated.
- **FR-011**: The admin navigation MUST include a clear visual differentiator between Objection Handling categories and Competitor Battlecards (e.g., distinct icon, color accent, or section label).
- **FR-012**: Only users with the Sales Enablement Admin role MUST be able to create, edit, or deactivate objection categories (RBAC-gated; unauthorized access returns an access-denied state).
- **FR-013**: The objection category list MUST support search by display label.
- **FR-014**: The list MUST display an "Inactive" badge on deactivated categories.

### Key Entities

- **ObjectionCategory**: Represents a single configurable objection type. Attributes: id, display label, trigger phrases (list), intent signals (list), recommended response, talk track, proof points, suggested follow-up questions, detection sensitivity (Strict | Broad), isActive status, version history.
- **ObjectionCategoryVersion**: A single audit record within an ObjectionCategory. Attributes: version number, editor display name, UTC timestamp, snapshot or description of changed fields.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admins can create a complete objection category (all fields, sensitivity selection, and preview review) in under 3 minutes.
- **SC-002**: Changes to any objection category are reflected in live call guidance within 5 minutes of saving — 100% of saves meet this SLA.
- **SC-003**: 100% of save attempts that lack trigger phrases or guidance content display a warning or confirmation gate before proceeding.
- **SC-004**: Every create and edit action generates a version record with editor name and timestamp — 0 unlogged mutations.
- **SC-005**: Deactivated categories remain accessible and reactivatable with 0 data loss.
- **SC-006**: Admin task completion rate for creating or editing an objection category exceeds 95% on first attempt without support.
- **SC-007**: Admins can visually distinguish Objection Handling categories from Competitor Battlecards in the shared admin navigation without additional explanation.

---

## Clarifications

### Session 2026-04-22

- Q: How should concurrent edits to the same objection category be handled when two admins save simultaneously? → A: Last-write-wins — most recent save wins; both editor names and timestamps are recorded in version history.
- Q: Are the "missing trigger phrases" and "missing guidance content" warnings soft (dismissible) or hard (blocking)? → A: Hard block — save is prevented entirely until the missing field is corrected; no override path.
- Q: Where in the UI is version history displayed to admins? → A: Collapsible section at the bottom of the edit view — read-only, collapsed by default.
- Q: How should duplicate category labels be handled? → A: Block save with inline error — "A category with this label already exists"; admin must rename before saving.
- Q: How should unsaved changes be handled when admin navigates away from the form? → A: Custom in-app modal — "You have unsaved changes. Leave or Stay?" with styled Leave/Stay buttons.

---

## Assumptions

- The admin UI follows the same UX pattern as the Competitor Battlecard admin views: 380px sidebar list with search, Plus/Pencil/Trash action icons, Inactive badge, and a detail/edit pane.
- RBAC enforcement is server-side; the frontend receives a 403 for unauthorized requests and renders an access-denied state.
- Version history records are stored and returned by the API; the frontend displays them read-only in a collapsible section at the bottom of the edit view, collapsed by default.
- "Propagation within 5 minutes" is a backend/infrastructure concern; the frontend shows a save confirmation and does not need to poll for propagation status.
- The rep guidance card preview layout matches the card design used by the real-time objection detection consumer (to be confirmed when that feature is designed).
- Broad sensitivity integration with the NLP classification layer is handled at the API/inference level; the frontend only stores and forwards the sensitivity flag.
- The Objection Handling admin section is added to the existing admin navigation area, not a new top-level route.
- Missing trigger phrases and missing guidance content are hard validation blocks — save is not possible until corrected (no dismiss/override path).
