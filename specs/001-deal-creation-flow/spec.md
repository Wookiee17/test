# Feature Specification: CRM Deal Creation Flow

**Feature Branch**: `001-deal-creation-flow`
**Jira**: SAL-647
**Created**: 2026-06-10
**Status**: Draft

---

## Clarifications

### Session 2026-06-10

- Q: Who can open the "New Deal" modal and create deals? → A: All authenticated users (any logged-in rep).
- Q: How far back should activity history go in Step 2? → A: All available history, no time limit (paginated for large volumes).
- Q: Which contacts appear in the Step 1 contact panel? → A: Only contacts linked to the selected account.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Create a New Deal with Full Context (Priority: P1)

A sales rep identifies a new sales opportunity and wants to create a deal that is immediately linked to the right account, the right contacts, and the full history of past interactions — all in a single guided flow without switching screens.

**Why this priority**: This is the core value proposition of the feature. A deal without account, contact, and activity context is incomplete and forces reps to manually backfill data after the fact. Solving this in one flow reduces friction and increases CRM adoption.

**Independent Test**: Can be fully tested by clicking "New Deal", completing both steps, and verifying that the saved deal appears in the deals list with the correct account, contacts, and backdated activity associations.

**Acceptance Scenarios**:

1. **Given** a rep is on the Deals list, **When** they click "New Deal", **Then** a full-screen modal opens with a two-step stepper ("Account & Contacts" → "Associate activity") and the first step is active.
2. **Given** the modal is open on Step 1, **When** the rep types in the account search field, **Then** matching accounts appear in real time; selecting one locks it in and reveals the deal details fields and contact selection panel.
3. **Given** an account is selected, **When** the rep fills in deal name (required) and optional fields (amount, stage, owner, close date), **Then** the "Continue to activity" button becomes enabled.
4. **Given** Step 1 is complete, **When** the rep clicks "Continue to activity", **Then** the modal advances to Step 2 and loads all past activities involving the account's contacts, with all items pre-selected.
5. **Given** Step 2 is loaded, **When** the rep reviews and optionally deselects activities, **Then** the association bar updates to reflect the count, earliest interaction date, and relationship span.
6. **Given** the rep clicks "Associate with deal", **When** the save completes, **Then** the deal is created, the selected activities are linked to it, and the rep is navigated to the new deal's detail view.

---

### User Story 2 — Two-Column Contact Selection (Priority: P2)

A rep wants to explicitly choose which contacts from an account are part of a deal, rather than having the system auto-associate everyone. They need to see all available contacts on the left and build a precise stakeholder list on the right.

**Why this priority**: Implicit contact association leads to noisy deal views and confusion when accounts have many contacts across multiple deals. Explicit selection gives the rep control and maintains clean stakeholder lists.

**Independent Test**: Can be tested independently by selecting an account in Step 1, adding and removing contacts using the two-column panel, and verifying only the selected contacts appear on the saved deal.

**Acceptance Scenarios**:

1. **Given** an account is selected, **When** the contacts section loads, **Then** a two-column layout shows all available contacts on the left and an empty "On this deal" panel on the right.
2. **Given** the contacts panel is visible, **When** the rep clicks "Add" next to a contact, **Then** that contact moves to the right panel and the button changes to "Added".
3. **Given** a contact is on the right panel, **When** the rep clicks the remove (×) icon, **Then** the contact is removed from the right panel.
4. **Given** many contacts exist, **When** the rep types in the contact search field, **Then** the left panel filters in real time to matching names or emails.
5. **Given** a contact is already linked to another active deal, **When** it appears in the contact list, **Then** it is visually flagged as "Linked".

---

### User Story 3 — Associate Activities to an Existing Deal (Priority: P2)

A sales rep working on an existing deal wants to retrospectively associate past activities (emails, calls, meetings, notes, DMs) that were not captured at deal creation time. They access this from the deal's Past Activities card without leaving the deal view.

**Why this priority**: Deals are sometimes created before all historical context is gathered. Reps need a way to enrich existing deals without re-creating them.

**Independent Test**: Can be tested by opening any existing deal, clicking the red link icon on the Past Activities card, selecting activities, clicking "Associate", and verifying the activities are linked to the deal.

**Acceptance Scenarios**:

1. **Given** a rep is viewing a deal, **When** they look at the Past Activities card, **Then** a red link icon is visible in the card header.
2. **Given** the rep clicks the red link icon, **When** the modal opens, **Then** it shows all activities from the deal's associated contacts, grouped by type, all pre-selected.
3. **Given** the modal is open, **When** the rep deselects individual activities or clears a group, **Then** the association bar updates the count and date range accordingly.
4. **Given** the rep clicks "Associate", **When** the call succeeds, **Then** a success notification appears and the modal closes.

---

### User Story 4 — Activity Grouped View with Collapse/Expand (Priority: P3)

A rep reviewing dozens of activities wants to navigate them efficiently by type rather than scrolling through a flat list. They want to collapse/expand activity groups and select or clear entire groups at once.

**Why this priority**: With 20–50+ activities typical for a multi-month deal, a flat list is unusable. Grouping by type lets reps quickly assess coverage and deselect irrelevant categories.

**Independent Test**: Can be tested by opening either activity modal and verifying that each activity type renders as a collapsible group with an accurate count badge, and that the "All/Clear" toggle correctly selects or deselects the entire group.

**Acceptance Scenarios**:

1. **Given** activities are loaded, **When** they are displayed, **Then** they are grouped by type (Email, Meeting, Call transcript, Note, Slack DM, LinkedIn DM, X DM, Call log) with a selected/total count badge per group.
2. **Given** a group is expanded, **When** the rep clicks the group header, **Then** the group collapses; clicking again expands it.
3. **Given** a group has some items deselected, **When** the rep clicks "All", **Then** all items in that group become selected; "Clear" deselects all.
4. **Given** the rep is on the activity step, **When** they click "Select all" or "Deselect all", **Then** all activities across all groups are toggled accordingly.

---

### Edge Cases

- What happens when an account has no contacts? The contact panel shows an empty state; the rep may still proceed to Step 2, which also shows an empty state.
- What happens when an account's contacts have no activities? Step 2 shows an empty-state message; the rep can still create the deal without activity links.
- What happens if deal creation fails? The modal stays open, an error notification is shown, and no activities are associated.
- What happens if activity association fails after the deal is saved? The deal is still created (non-fatal); a toast surfaces the error and the rep can retry via the standalone associate modal.
- What happens if the rep dismisses the modal mid-flow? No data is saved and the rep returns to their previous screen with no side effects.
- What happens when a contact is shared across multiple active deals? The contact is flagged as "Linked" but can still be added to the new deal.

---

## Requirements *(mandatory)*

### Functional Requirements

**Step 1 — Account & Contacts**

- **FR-001**: The system MUST provide a full-screen deal creation modal (≥95% viewport) accessible via the "New Deal" button on the Deals list to all authenticated users regardless of role.
- **FR-002**: The modal MUST display a persistent two-step stepper indicating the current step at all times.
- **FR-003**: The rep MUST be able to search for an account by name or domain in real time; selecting one locks it in with a "Change" option.
- **FR-004**: Deal detail fields (name, amount, stage, owner, expected close date) MUST appear only after an account is selected; deal name is required before advancing.
- **FR-005**: The contact panel MUST present a two-column layout — contacts linked to the selected account on the left (searchable, each with an "Add" action) and selected contacts on the right (each with a "Remove" action). Only contacts belonging to the chosen account are shown; global CRM contacts are not included.
- **FR-006**: Contacts already linked to another active deal MUST be visually flagged as "Linked".
- **FR-007**: The "Continue to activity" button MUST remain disabled until at least an account and a deal name are provided.

**Step 2 — Associate Activity**

- **FR-008**: Upon entering Step 2, the system MUST load all available activities involving the selected account's contacts with no time-based cutoff; results are paginated to manage large volumes.
- **FR-009**: All loaded activities MUST be pre-selected by default; reps deselect items they do not want to associate.
- **FR-010**: Activities MUST be grouped by type (Email, Meeting, Call transcript, Note, Slack DM, LinkedIn DM, X DM, Call log) with a collapsed/expanded toggle and a selected/total count badge per group.
- **FR-011**: Each group MUST have an "All" / "Clear" toggle to select or deselect all items in that group at once.
- **FR-012**: A prominent association bar MUST show the total selected count, the earliest interaction date (history backdate start), and the relationship span.
- **FR-013**: Clicking "Associate with deal" MUST create the deal record first, then link all selected activities; activity association failure MUST NOT prevent deal creation.
- **FR-014**: On successful save, the rep MUST be taken directly to the new deal's detail view.

**Standalone Associate Activity Modal**

- **FR-015**: A visually distinct red link icon MUST be present in the Past Activities card header on every deal detail view.
- **FR-016**: Clicking the icon MUST open a modal (≥75% viewport) showing activities for the deal's contacts, all pre-selected, grouped by type.
- **FR-017**: The rep MUST be able to select/deselect individual activities or entire groups before associating.
- **FR-018**: Clicking "Associate" MUST link selected activities to the deal and confirm via a success notification; the modal closes on success.

**General**

- **FR-019**: Both modals MUST be dismissible at any point (Cancel or × icon) with no data persisted.
- **FR-020**: Primary action buttons MUST use the brand's deep indigo colour (#444791) consistently across both modals.

### Key Entities

- **Deal**: A sales opportunity linked to one account, zero or more contacts, and zero or more activity associations. Has name, amount, stage, owner, and expected close date.
- **Account (Company)**: The organisation the deal is associated with. Has name, domain, and a list of contacts.
- **Contact**: An individual at the account relevant to the deal. May be shared across multiple deals.
- **Activity**: A historical interaction between the rep and account contacts — emails, meetings, call transcripts, call logs, notes, and direct messages (Slack, LinkedIn, X). Each has a type, direction (inbound/outbound), timestamp, subject, preview, and source reference.
- **Activity Association**: A link between a deal and a specific activity, recording source type and source identifier for traceability.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can create a fully-contextualised deal (account + contacts + activity history) in a single uninterrupted flow without leaving the Deals list.
- **SC-002**: The full deal creation flow (both steps) can be completed in under 3 minutes for a typical deal with up to 50 activities.
- **SC-003**: All activities from the account's contacts are surfaced in Step 2 within 3 seconds of the rep advancing from Step 1.
- **SC-004**: Activity association failure does not block deal creation — the deal record is always saved even if the association step fails.
- **SC-005**: Reps can retrospectively associate activities to an existing deal from the deal detail view without navigating away.
- **SC-006**: 100% of deals created via this flow have a correct bi-directional Account ↔ Deal link and Contact ↔ Deal links for all explicitly selected contacts.
- **SC-007**: The modal can be dismissed at any point with zero data persisted to the backend.

---

## Assumptions

- Account search and contact list use existing company and contact APIs; no new search endpoints are required.
- Activity types are limited to: Email, Meeting, Call transcript, Call log, Note, Slack DM, LinkedIn DM, X DM. New sources may be added in a future iteration.
- Owner defaults to the currently logged-in user; team-member selection is available but not required.
- The mini timeline visualisation in the association bar is deferred pending design sign-off.
- MEDDIC/BANT qualification fields are explicitly out of scope for this story (separate Jira ticket).
- The stage dropdown uses existing stage options already defined in the application.
- Activity disassociation is not exposed in these modals (future iteration).
