# Research: SAL-600 Contact Activity CRUD

## R1 — Identifying mutable (rep-logged) activities + obtaining `activityId` from the feed

**Question**: The timeline (`GET /B9C4E2A7?contactId=`) merges multiple sources; its normalised `InteractionPayload` currently exposes no `activityId` and no "is this a rep-logged contact_activity row" flag. Edit/Delete (`PATCH|DELETE /{activityId}`) require both.

- **Decision**: Surface `activityId` and an `isManual` boolean onto `InteractionPayload` by reading them out of the raw B9C4E2A7 entry in `useContactTimelineData`'s normaliser. Gate affordances on `isManual && !!activityId`. If the B9C4E2A7 entry does **not** reliably carry the `contact_activity` id / source, fall back to fetching the rep-logged subset from `GET /B2C3D4E5/contacts/{contactId}/activities` (which returns `activityId` per record per the contract) and match it into the feed by id (or by type+timestamp).
- **Rationale**: Keeps a single merged feed and a single render path; only adds two optional fields. The list endpoint is the authoritative source of mutable activities, so it is the safe fallback. The exact raw field name (`activityId` vs `id` vs `activity_id`) and the source discriminator (`source === "MANUAL"`/`"LOCAL"` vs `"CRM"`) are confirmed at runtime (quickstart step), not guessed in code — the normaliser checks several candidate keys.
- **Alternatives considered**:
  - *Render a separate "rep-logged" list section from B2C3D4E5 with its own affordances* — rejected: duplicates the feed, breaks the single chronological timeline the spec describes.
  - *Show affordances on every item and let the server 403/404* — rejected: violates FR-009 and produces broken UX on synced items.

## R2 — Edit payload shape under the generic PATCH contract

**Question**: `PATCH /D4E5F6A7/{id}` accepts only `{ note (required), metadata (optional, replaces existing) }`. The spec wants full per-type edit fidelity (Clarify A2).

- **Decision**: The edit form reuses each type's create form. On save, `buildEditPatch(type, formData)` maps the type's **primary text** (callNotes / emailBody / meetingNotes / body) → `note`, and **all other type-specific fields** (outcome, direction, durations, subject, dueDate, isCompleted, attendees, occurredAt) → a flat `metadata` object. Because `metadata` *replaces*, the builder always emits the **complete** current field set (not a diff), so nothing is dropped.
- **Rationale**: Single mapping module keeps create and edit symmetric; "always send full metadata" is the correct semantics for a replace-style field.
- **Alternatives considered**: Note-only editing (rejected — Clarify chose full fidelity); diff-based metadata (rejected — replace semantics make diffs unsafe).
- **Open verification (R2 in plan)**: the exact `metadata` key names the server reads back for each type. Confirm in demo; the mapping module isolates this so only one file changes if names differ.

## R3 — Create coverage for the three currently-disabled types

**Question**: DM is commented out; Note and Task tabs don't exist; per-type Notes/body fields are commented out. Clarify A1 = enable all six.

- **Decision**: Add `NOTE` and `TASK` to `ACTIVITY_TYPES`; add `NoteTabForm` (body + occurredAt) and `TaskTabForm` (body + dueDate + isCompleted); re-enable the DM tab via the existing `SimpleTabForm` (subject + body); un-comment the Notes/body fields in Call/Email/Meeting forms and the corresponding payload lines in the dialog. Add duration inputs (`callDurationSeconds`, `meetingDurationSeconds`) per the create contract.
- **Rationale**: The infrastructure already exists and was deliberately stubbed; re-enabling + two small forms satisfies the ticket with minimal new surface.
- **Alternatives considered**: All-six-minus-DM (rejected by Clarify A1).

## R4 — Create/Edit dialog: one component or two?

- **Decision**: Generalise `LogActivityDialog` with a `mode: "create" | "edit"` prop and an optional `activity` for pre-fill, keeping its filename and default export. Matches the SAL-601 `CreateEditDealModal` precedent.
- **Rationale**: Avoids duplicating six tab forms and the submit/validation logic; one place to maintain.
- **Alternatives considered**: A separate `EditActivityDialog` (rejected — duplication, drift risk).

## R5 — Refresh strategy

- **Decision**: Reuse `useContactTimelineData`'s existing `refresh()` (bumps `reloadToken`, re-fetches interactions, resets email pagination) after any successful create/edit/delete. Toast on error. No optimistic updates, no TanStack Query cache for activities.
- **Rationale**: Matches existing create flow (`onSuccess` already calls refresh) and Clarify A6; lowest risk.
- **Alternatives considered**: Optimistic update with rollback (rejected — complexity, Clarify A6).
