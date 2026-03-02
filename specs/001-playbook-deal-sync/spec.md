# Feature Specification: Playbook Deal Sync — Conditional Deal & CRM Actions

**Feature Branch**: `001-playbook-deal-sync`
**Created**: 2026-02-26
**Status**: Draft
**Input**: User description: "Manage the Create Deal link label and Sync to CRM button in the Meeting Playbook card based on two API variables: HasDeal and IsDealSynedToCrm. The meeting detail API response now includes these two boolean fields on each company object."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create Deal from Playbook Card (Priority: P1)

A sales rep opens a meeting that has associated companies but no deal has been created yet. In the Meeting Playbook card, they see a "Create Deal" button. Clicking it opens a deal creation modal where they fill in deal details (name, amount, stage, pipeline, close date, description). After submitting, the deal is created and linked to the meeting and its companies.

**Why this priority**: Creating a deal is the primary entry point for the entire deal-to-CRM workflow. Without a deal, there is nothing to sync.

**Independent Test**: Can be fully tested by navigating to a meeting with companies where `hasDeal` is `false`, clicking "Create Deal," filling out the form, and verifying the deal is created successfully.

**Acceptance Scenarios**:

1. **Given** a meeting with one or more companies where `hasDeal` is `false`, **When** the user views the Playbook card, **Then** a "Create Deal" button is displayed.
2. **Given** the "Create Deal" button is visible, **When** the user clicks it, **Then** a deal creation modal opens pre-filled with the company name as part of the deal name.
3. **Given** the deal creation modal is open, **When** the user fills in the required field (deal name) and submits, **Then** the deal is created and the button transitions to "Sync to CRM."

---

### User Story 2 - Sync Deal to CRM (Priority: P1)

A sales rep opens a meeting where a deal exists (`hasDeal` is `true`) but has not yet been synced to the CRM (`isDealSyncedToCrm` is `false`). They see a "Sync to CRM" button in the Playbook card. Clicking it initiates the CRM sync. While syncing, a loading indicator is shown. On success, a confirmation toast appears and the button transitions to a "Synced to CRM" badge.

**Why this priority**: Syncing to CRM is the core business value — deals created in the meeting context must flow into the CRM for pipeline management.

**Independent Test**: Can be fully tested by navigating to a meeting where `hasDeal` is `true` and `isDealSyncedToCrm` is `false`, clicking "Sync to CRM," and verifying the sync completes with a success message.

**Acceptance Scenarios**:

1. **Given** a meeting with companies where `hasDeal` is `true` and `isDealSyncedToCrm` is `false`, **When** the user views the Playbook card, **Then** a "Sync to CRM" button is displayed.
2. **Given** the "Sync to CRM" button is visible, **When** the user clicks it, **Then** the button shows a loading/spinner state with "Syncing..." text and is disabled.
3. **Given** the CRM sync completes successfully, **When** the response returns, **Then** a success toast is shown ("Synced to CRM") and the button transitions to a read-only "Synced to CRM" badge.
4. **Given** the CRM sync fails, **When** the response returns an error, **Then** an error toast is shown and the "Sync to CRM" button remains clickable for retry.

---

### User Story 3 - View Synced Status (Priority: P2)

A sales rep opens a meeting where the deal has already been synced to the CRM (`hasDeal` is `true` and `isDealSyncedToCrm` is `true`). They see a green "Synced to CRM" badge with a checkmark icon in the Playbook card. This is read-only — no further action is needed.

**Why this priority**: Provides confirmation and prevents duplicate sync attempts. Important for user confidence but not an action-driving flow.

**Independent Test**: Can be fully tested by navigating to a meeting where both flags are `true` and verifying the green badge is displayed with no actionable button.

**Acceptance Scenarios**:

1. **Given** a meeting with companies where `hasDeal` is `true` and `isDealSyncedToCrm` is `true`, **When** the user views the Playbook card, **Then** a green "Synced to CRM" badge with a checkmark icon is displayed.
2. **Given** the "Synced to CRM" badge is displayed, **When** the user views it, **Then** there is no clickable action — the badge is read-only.

---

### Edge Cases

- What happens when no companies are associated with the meeting? The deal/CRM section is not rendered at all.
- What happens when multiple companies are associated and they have mixed `hasDeal`/`isDealSyncedToCrm` values? The system uses `Array.some()` — if any company meets the condition, the corresponding UI state is shown. Priority order: synced > has deal but not synced > no deal.
- What happens when the API returns `null` or `undefined` for `hasDeal` or `isDealSyncedToCrm`? These are treated as `false` (optional booleans default to falsy).
- What happens if the user's auth token is missing or expired when they click "Sync to CRM"? An error toast is displayed asking the user to log in again.
- What happens if deal creation succeeds but the user navigates away before syncing? The deal persists server-side; on next visit, the "Sync to CRM" button will be shown based on the updated API response.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a "Create Deal" button in the Playbook card when no company associated with the meeting has a deal (`hasDeal` is `false` for all companies).
- **FR-002**: System MUST display a "Sync to CRM" button in the Playbook card when at least one company has a deal but none are synced to CRM (`hasDeal` is `true` and `isDealSyncedToCrm` is `false`).
- **FR-003**: System MUST display a read-only "Synced to CRM" green badge with a checkmark icon when at least one company has a deal that is synced to CRM (`hasDeal` is `true` and `isDealSyncedToCrm` is `true`).
- **FR-004**: System MUST hide the deal/CRM section entirely when no companies are associated with the meeting.
- **FR-005**: The "Create Deal" button MUST open a deal creation modal pre-filled with the first company's name appended with "Deal" as the default deal name.
- **FR-006**: The "Sync to CRM" button MUST show a loading state ("Syncing..." with spinner) while the sync request is in progress and be disabled during that time.
- **FR-007**: System MUST display a success toast notification when CRM sync completes successfully.
- **FR-008**: System MUST display an error toast notification when CRM sync or deal creation fails, and allow the user to retry.
- **FR-009**: The conditional display logic MUST follow this priority: synced badge > sync button > create deal button (evaluated using `Array.some()` across all meeting companies).

### Key Entities

- **Company**: A business entity associated with a meeting. Key attributes: `id`, `name`, `domain`, `hasDeal` (boolean), `isDealSyncedToCrm` (boolean).
- **Deal**: A sales opportunity created from a meeting context. Key attributes: name, amount, stage, pipeline, close date, description. Linked to companies and contacts from the meeting.
- **Meeting**: A calendar event with associated companies, attendees, and a playbook. The Playbook card is the UI surface for deal/CRM actions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can identify the deal status (no deal, deal exists, synced to CRM) within 1 second of viewing the Playbook card.
- **SC-002**: Users can create a deal from the Playbook card in under 30 seconds (open modal, fill name, submit).
- **SC-003**: Users can sync a deal to CRM in a single click, with visual feedback within 1 second of clicking.
- **SC-004**: 100% of meetings with no associated companies show no deal/CRM section (no confusing empty states).
- **SC-005**: Error scenarios (failed sync, failed deal creation) always display user-friendly messages with retry capability.

## Assumptions

- The meeting detail API response already includes `hasDeal` and `isDealSyncedToCrm` as boolean fields on each company object.
- The deal creation and CRM sync API endpoints are already available and functional.
- The `handleCreateDeal`, `handleOpenDealModal`, and `handleSyncToCRM` handler functions already exist in the codebase.
- The deal creation modal with form fields (name, amount, stage, pipeline, close date, description) already exists.
- The UI state transitions (button to badge) are driven by the API response on subsequent loads, not by local state mutation after the action.
