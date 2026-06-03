# Feature Specification: Deal CRUD — Create / Edit / Delete with Contact & Account Associations

**Feature Branch**: `feature/SAL-601-deal-crud-actions`
**Jira**: SAL-601
**Created**: 2026-06-02
**Status**: Implemented
**Priority**: P1 / High

---

## Clarifications

### Session 2026-06-02

- Q: Where should the create-deal entry point live? → A: A plus (`+`) icon in the Deals sidebar header, next to the existing sort control.
- Q: Edit/delete affordance per deal? → A: Pencil + trash icons revealed on hover over each deal card (matching the Contacts list pattern: `bg-teams-hover` base, pencil `hover:bg-teams-icon-hover`, trash `hover:bg-red-500`, both icons `text-foreground`).
- Q: Create vs edit — one component or two? → A: One unified `CreateEditDealModal` driven by a `mode` prop (`"create" | "edit"`).
- Q: Stage values — reuse CRM camelCase or plain English? → A: Plain English via a new `DEAL_STAGE_OPTIONS` constant; when editing a CRM-sourced deal whose stage isn't in the list, inject a one-off `<option>` so the current value is preserved.
- Q: Form library? → A: No React Hook Form — inline `useState`, matching the existing deal-creation form in `MeetingDetail.tsx`.
- Q: Delete tested in automated suites? → A: No. Per project policy (subir@saleslife.ai) no automated test may exercise a delete.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Create a Deal (Priority: P1)

As a sales rep, I click a plus icon in the Deals view and enter deal details (name, stage, amount, close date, account, contacts, description), so I can add a new opportunity to my pipeline without leaving SalesLife.

**Why this priority**: Core capability that unblocks native pipeline management without an external CRM.

**Independent Test**: Click `+` in the Deals sidebar, fill name + stage, submit; the new deal appears in the list and the sidebar navigates to it.

**Acceptance Scenarios**:

1. **Given** the Deals view, **When** I click the `+` icon, **Then** the Create Deal modal opens with Stage defaulting to "Discovery".
2. **Given** the modal, **When** I enter only a name and submit, **Then** the deal is created (minimal payload `{name, stage}`) and the list refreshes.
3. **Given** the modal, **When** I fill amount, close date, account, and one or more contacts, **Then** the create request includes `amount`, `closedDate`, `companyId`, and `contactIds`.
4. **Given** the name field is empty, **When** I view the submit button, **Then** it is disabled.

### User Story 2 — Edit an Existing Deal (Priority: P1)

As a sales rep, I hover a deal card, click the pencil icon, and edit any field on a pre-filled form, so I can keep opportunity data current.

**Why this priority**: Editing is as essential as creation for pipeline upkeep.

**Independent Test**: Hover a deal → click pencil → modal opens pre-filled → change amount → save → list refreshes.

**Acceptance Scenarios**:

1. **Given** a deal sourced from the list API, **When** I open Edit, **Then** name, stage, amount, close date, account, contacts, and description pre-fill from the deal record.
2. **Given** a CRM deal whose stage is not in `DEAL_STAGE_OPTIONS` (e.g. `appointmentscheduled`), **When** the modal opens, **Then** that stage is shown as a selectable option and remains selected.
3. **Given** the deal's `closedDate` arrives in any of ISO, `dd/MM/yyyy`, or `MM/dd/yyyy` formats, **When** the modal opens, **Then** the date input shows the correct `yyyy-MM-dd` value.
4. **Given** edits, **When** I save, **Then** a PATCH is sent to `/{DEAL_UPDATE}/{id}` and the list refreshes.

### User Story 3 — Delete a Deal (Priority: P2)

As a sales rep, I hover a deal card, click the trash icon, and confirm in a dialog, so I can remove deals that are no longer relevant.

**Why this priority**: Completes CRUD; lower priority than create/edit.

**Independent Test**: Hover a deal → click trash → confirm → deal is removed from the list.

**Acceptance Scenarios**:

1. **Given** a deal card, **When** I click the trash icon, **Then** a confirmation dialog appears naming the deal.
2. **Given** the confirmation, **When** I confirm, **Then** a DELETE is sent to `/{DEAL_DELETE}/{id}`, a spinner shows, and on success the list refreshes.
3. **Given** the confirmation, **When** I cancel, **Then** no request is made.

### User Story 4 — Associate Contacts & Account (Priority: P2)

As a sales rep, I search SalesLife contacts and companies from within the deal form and associate one account and multiple contacts.

**Independent Test**: Open the Account dropdown, search, select one company; open Contacts, search, multi-select; submit and verify `companyId` + `contactIds` in the payload.

**Acceptance Scenarios**:

1. **Given** the Account selector, **When** I type, **Then** results are fetched server-side via `GetCompaniesPaginated`; selecting one fills the field; "Clear selection" empties it.
2. **Given** the Contacts selector, **When** I type, **Then** results are fetched via `GetContactsPaginated`; selecting toggles a removable badge.
3. **Given** a long result list, **When** I scroll with the mouse wheel, **Then** the dropdown list scrolls (rendered inline within the Dialog tree to avoid the `react-remove-scroll` wheel block on portaled content).

---

## Functional Requirements

- **FR-001**: A `+` control in the Deals sidebar header opens the Create Deal modal.
- **FR-002**: Each deal card exposes hover pencil (edit) and trash (delete) controls styled to match the Contacts list.
- **FR-003**: Create sends `POST /{DEAL_CREATE}`; Edit sends `PATCH /{DEAL_UPDATE}/{id}`; Delete sends `DELETE /{DEAL_DELETE}/{id}`. All include the `authToken` header.
- **FR-004**: Deal name is required; submit is disabled when empty.
- **FR-005**: Stage options come from `DEAL_STAGE_OPTIONS`; an out-of-list current stage is preserved on edit.
- **FR-006**: Account is single-select; Contacts are multi-select; both query existing paginated list endpoints.
- **FR-007**: After any successful mutation the deal list refreshes (`refreshDeals(1, true)`); after create, the sidebar navigates to the new deal.
- **FR-008**: `closedDate` is normalised from ISO / `dd/MM/yyyy` / `MM/dd/yyyy` to `yyyy-MM-dd` for the date input.

## Non-Functional / Constraints

- Loose TypeScript (`strict: false`); native `fetch` with `authToken`; shadcn/ui + Tailwind.
- No new Context providers; no axios; no hardcoded API base URLs.
- No automated test may exercise the delete path (project policy).

## Out of Scope

- Server-side validation/sanitisation (frontend forwards raw values; server is the source of truth).
- Pipeline management UI; bulk operations; CRM write-back beyond the provided endpoints.
