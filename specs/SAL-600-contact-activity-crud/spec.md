# Feature Specification: Contact Activity CRUD — Create / Edit / Delete across all six activity types

**Feature Branch**: `feature/SAL-600-contact-activity-crud`
**Jira**: SAL-600
**Created**: 2026-06-04
**Status**: Clarified
**Priority**: P1 / High

---

## Overview

SalesLife aims to give reps a single, aggregated record of every interaction with a prospect — comparable to HubSpot or Gong — inside one AI-enhanced interface. Today the platform can surface calls and LinkedIn DMs via the extension, and reps can *create* (log) calls, emails, and meetings from the contact detail view. Reps cannot yet **edit** or **delete** activities, and three of the six required activity types (DM, NOTE, TASK) are not yet loggable.

For the MVP, reps who do not have a CRM connected need a complete, editable record of all touchpoints. This feature completes activity logging across all six common sales touchpoints — **CALL, DM, EMAIL, MEETING, NOTE, TASK** — and adds the missing **edit** and **delete** capabilities. This data feeds the local SalesLife database that underpins analytics and AI-generated insights.

**This feature does NOT rebuild** the existing create (POST) and list/timeline (GET) flows; it extends them with Edit (PATCH) and Delete, completes type coverage in the create/edit form, and adds the timeline affordances.

---

## Clarifications

### Session 2026-06-04

- Q: Create-side scope — only the 3 enabled types, or all six? → A: **All six types.** Enable the disabled DM tab, add Note + Task tabs, re-enable the commented-out Notes fields, keep Call/Email/Meeting. (Confirms A1.)
- Q: Edit-form fidelity given the generic `PATCH {note, metadata}` contract? → A: **Full per-type form.** Reuse the per-type create forms, pre-filled; map primary text → `note` and type-specific fields → `metadata`. (Confirms A2.)
- Q: Which timeline entries expose edit/trash affordances? → A: **Only rep-logged activities** that carry a mutable `activityId`; synced/aggregated feed items (rich email/meeting cards without an activityId) stay read-only. (Confirms A3 / FR-009.)
- Q: Error handling and post-mutation refresh strategy? → A: **shadcn toast on failure + the existing `useContactTimelineData` `refresh()` token on success.** No optimistic updates, no new cache layer. (Confirms A6 / FR-010.)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Log an activity of any of the six types (Priority: P1)

As a sales rep, I open the "Log Activity" control on the contact detail view, choose an activity type (Call, DM, Email, Meeting, Note, or Task), fill in the fields relevant to that type, and save — so the touchpoint is recorded against the contact.

**Why this priority**: Complete create coverage is the core capability that lets reps maintain a full record without an external CRM. Three types (DM, Note, Task) are currently missing and must be added.

**Independent Test**: Open Log Activity, pick "Note", type a body, save; the note appears at the top of the contact's activity timeline.

**Acceptance Scenarios**:

1. **Given** the contact detail view, **When** I open Log Activity, **Then** I can select any of the six types: Call, DM, Email, Meeting, Note, Task.
2. **Given** the Call type, **When** I fill notes, outcome, direction, duration, and date/time and save, **Then** the activity is created and the timeline refreshes to show it.
3. **Given** the Note type, **When** I enter a body and save, **Then** the note is created with that body.
4. **Given** the Task type, **When** I enter a body, due date, and completion state and save, **Then** the task is created.
5. **Given** the Email type, **When** I enter subject, body, and direction and save, **Then** the email activity is created.
6. **Given** the Meeting type, **When** I enter notes, outcome, start time, and duration and save, **Then** the meeting activity is created.
7. **Given** the DM type, **When** I enter a subject and body and save, **Then** the DM activity is created.
8. **Given** a required field is empty, **When** I view the save button, **Then** it is disabled (or save is blocked with inline validation).

### User Story 2 — Edit an existing activity (Priority: P1)

As a sales rep, I reveal an edit affordance on an activity in the timeline, open a form pre-filled with that activity's current values, change one or more fields, and save — so I can keep the record accurate.

**Why this priority**: Editing is as essential as creation for an accurate touchpoint history.

**Independent Test**: Hover a logged activity → click the pencil → form opens pre-filled → change the note → save → the timeline entry reflects the updated text.

**Acceptance Scenarios**:

1. **Given** a logged activity in the timeline, **When** I hover it, **Then** an edit (pencil) affordance appears.
2. **Given** I click the pencil, **When** the form opens, **Then** it is pre-filled with the activity's current note/body and type-specific values.
3. **Given** the edit form, **When** I change values and save, **Then** the activity is updated and the timeline refreshes to show the new values.
4. **Given** the edit form, **When** I clear the required note/body, **Then** save is disabled.
5. **Given** a save failure, **When** the request errors, **Then** an error toast is shown and the form remains open with my edits intact.

### User Story 3 — Delete an activity (Priority: P2)

As a sales rep, I reveal a delete affordance on an activity, confirm in a dialog, and the activity is removed from the timeline — so I can clean up records that are no longer relevant.

**Why this priority**: Completes CRUD; lower priority than create/edit.

**Independent Test**: Hover a logged activity → click the trash icon → confirm in the dialog → the entry disappears from the timeline.

**Acceptance Scenarios**:

1. **Given** a logged activity, **When** I hover it, **Then** a delete (trash) affordance appears.
2. **Given** I click the trash icon, **When** the confirmation dialog opens, **Then** it names/describes the activity being deleted.
3. **Given** the confirmation, **When** I confirm, **Then** the activity is deleted, a spinner shows during the request, and on success the timeline refreshes without the entry.
4. **Given** the confirmation, **When** I cancel, **Then** no request is made and the activity remains.

### User Story 4 — Recognise every activity type at a glance (Priority: P2)

As a sales rep scanning the timeline, I see each activity rendered with a type-appropriate icon and field labels — so I can distinguish a call from an email from a task without reading every detail.

**Independent Test**: Create one activity of each type; verify each shows a distinct icon and correctly labelled fields in the timeline.

**Acceptance Scenarios**:

1. **Given** activities of all six types in the timeline, **When** I view the feed, **Then** each renders with a distinct, type-appropriate icon (e.g. phone for Call, envelope for Email, calendar for Meeting, chat for DM, note glyph for Note, checkbox/clipboard for Task).
2. **Given** a Task activity, **When** it renders, **Then** its due date and completion state are visible.
3. **Given** edit/delete affordances, **When** they appear, **Then** they appear only on activities that originate from the rep-logged activity store (those carrying a mutable activity id), not on read-only synced/aggregated feed items.

---

## Functional Requirements

- **FR-001**: The existing "Log Activity" control on the contact detail view MUST offer all six activity types — Call, DM, Email, Meeting, Note, Task — each with a type-specific input form and relevant field labels.
- **FR-002**: Creating an activity MUST continue to call the existing create endpoint (`POST /F3A1B290`) with `contactId`, `activityType`, the type-specific fields, and `occurredAt`; on success the timeline MUST refresh to show the new activity.
- **FR-003**: Each rep-logged activity in the timeline MUST expose a hover-revealed edit (pencil) and delete (trash) affordance, styled to match the Contacts/Deals list pattern.
- **FR-004**: Editing MUST open a form pre-filled with the activity's current values and, on save, send `PATCH /D4E5F6A7/{activityId}` with `note` (required) and optional `metadata` (which replaces existing metadata); on success the timeline MUST refresh.
- **FR-005**: Deleting MUST present a confirmation dialog describing the activity; on confirm it MUST send `DELETE /E5F6A7B8/{activityId}` and, on success, remove the entry / refresh the timeline. Cancelling MUST send no request.
- **FR-006**: Each of the six activity types MUST render in the timeline with a distinct, type-appropriate icon and correctly labelled fields.
- **FR-007**: Required fields per type MUST block submission when empty (Call: notes/outcome; Note/Task/DM: body; Email: body/subject; Meeting: notes/start time — exact required set finalised in `/clarify`).
- **FR-008**: All create, edit, and delete requests MUST include the `authToken` header and use endpoint IDs from the central endpoint config — no hardcoded API base URLs.
- **FR-009**: Edit/delete affordances MUST be shown only for activities that carry a mutable activity id (rep-logged `contact_activity` records); read-only aggregated feed items (e.g. synced emails/meetings without an activity id) MUST NOT show them.
- **FR-010**: On any create/edit/delete failure, the user MUST see a clear error (toast) and the timeline MUST remain in a consistent state.

## Non-Functional / Constraints

- Loose TypeScript (`strict: false`); native `fetch` with `authToken`; shadcn/ui + Tailwind; TanStack Query v5 patterns where the codebase already uses them.
- No new Context providers; no axios; no hardcoded API base URLs; no secrets in code.
- Reuse the existing create dialog, per-type form components, and timeline components — extend, do not duplicate.
- Mirror the Deal CRUD UX conventions (unified create/edit dialog via a `mode` prop; hover pencil/trash; AlertDialog confirmation; refresh-on-success).
- No automated test (unit/regression/adversarial) may exercise the delete path (project policy — subir@saleslife.ai).

## Success Criteria

- **SC-001**: A rep can log an activity of each of the six types and see it appear in the timeline within a few seconds, in 100% of attempts for valid input.
- **SC-002**: A rep can edit any rep-logged activity and see the updated values reflected in the timeline without a full page reload.
- **SC-003**: A rep can delete a rep-logged activity in two clicks (trash → confirm) and the entry disappears from the timeline.
- **SC-004**: All six activity types are visually distinguishable by icon in the timeline.
- **SC-005**: No regression to the existing create flow for Call, Email, and Meeting.

## Key Entities

- **Contact Activity**: a rep-logged touchpoint against a contact. Has an `activityId`, an `activityType` (CALL | DM | EMAIL | MEETING | NOTE | TASK), an `occurredAt`/timestamp, a primary text (note/body), type-specific fields (e.g. outcome, direction, duration, due date, subject), optional `metadata`, and CRM sync state (`crmSyncStatus`/`crmSyncError`).
- **Activity Timeline**: the merged feed of activities for a contact, combining rep-logged activities with other interaction sources.

## Assumptions

- **A1 (scope = all six types)**: The ticket explicitly lists all six types for create, so this feature enables the currently-disabled DM tab and adds the missing Note and Task tabs, in addition to the existing Call/Email/Meeting tabs. Re-enabling currently-commented "Notes" fields is in scope where required by a type.
- **A2 (edit contract)**: Edit uses the generic `PATCH /D4E5F6A7/{activityId}` contract (`note` required, `metadata` optional and replacing). The edit form maps the activity's primary text to `note` and its type-specific fields to `metadata`. Pre-fill values come from the timeline payload and/or `GET /C3D4E5F6/{activityId}`.
- **A3 (mutability boundary)**: Only activities carrying a mutable activity id are editable/deletable. Aggregated/synced feed items without an activity id render read-only.
- **A4 (UX mirrors Deals)**: A unified create/edit dialog (`mode: "create" | "edit"`) and hover pencil/trash + AlertDialog confirmation, matching the SAL-601 Deal CRUD pattern.
- **A5 (timestamps)**: `occurredAt` (and the type-specific start/due times) default to the current time when not supplied; date inputs normalise to the format the create endpoint already expects.
- **A6 (refresh)**: After a successful mutation the timeline refreshes via the existing `useContactTimelineData` refresh mechanism; no new global cache layer is introduced.
- **A7 (server is source of truth)**: The frontend forwards raw field values; server-side validation/sanitisation and CRM write-back semantics are out of scope.

## Out of Scope

- Server-side validation, sanitisation, and CRM write-back behaviour beyond calling the provided endpoints.
- Editing/deleting aggregated feed items that have no rep-logged activity id (e.g. synced emails/meetings).
- Bulk operations, multi-select, or activity merging.
- Methodology/AI-insight changes downstream of the activity data.
- Automated coverage of the delete path (project policy).
