# Implementation Plan: SAL-600 Contact Activity CRUD

**Jira**: SAL-600
**Branch**: `feature/SAL-600-contact-activity-crud`
**Spec**: [spec.md](./spec.md)
**Status**: Planned

## Summary

Complete activity logging for the contact intelligence view: enable all six activity types in the create flow (Call, Email, Meeting already work; **add DM, Note, Task** and re-enable the commented-out Notes/body fields), and add the missing **Edit (PATCH)** and **Delete** capabilities with hover affordances on the timeline. Mirror the SAL-601 Deal CRUD pattern: a thin mutations hook + a unified `mode`-driven create/edit dialog + an `AlertDialog` delete confirmation, with the existing `useContactTimelineData.refresh()` driving the post-mutation reload.

## Technical Context

- **Language/Framework**: TypeScript 5 (`strict: false`), React 18, Vite 5 + SWC.
- **UI**: shadcn/ui (Dialog, AlertDialog, Tabs, Button, Input, Textarea, Select, Checkbox), Tailwind, Fluent UI icons (timeline) + Lucide (dialog tabs), as already used.
- **Server state**: existing `useContactTimelineData` hook (direct `fetch`, `reloadToken` refresh). No new TanStack Query cache layer (Assumption A6).
- **API**: native `fetch` with `authToken` header via `src/api/activityApi.ts`. Endpoint IDs from the spec's contract.
- **Constraints**: no axios, no hardcoded base URLs, no new Context providers, no automated delete tests.
- **NEEDS CLARIFICATION (resolved in research.md)**: how to obtain a mutable `activityId` and a "rep-logged" discriminator from the B9C4E2A7 timeline feed.

## Constitution Check

`/.specify/memory/constitution.md` is the unratified placeholder template — no concrete principles to gate against. The governing standards are `CLAUDE.md` §5 (Coding Standards) and §7 (Security Guardrails). Plan conforms: native fetch + authToken, central endpoint config, shadcn/ui reuse, co-located hooks/components, no delete tests. **Gate: PASS (N/A).**

## Architecture

### API Endpoints (added to `src/api/activityApi.ts`)

| Operation | ID | Method | Path | Status |
|-----------|----|--------|------|--------|
| Create | `F3A1B290` | POST | `/F3A1B290` | ✅ exists (`logActivity`) |
| List (per contact) | `B2C3D4E5` | GET | `/B2C3D4E5/contacts/{contactId}/activities` | ➕ add `listContactActivities` |
| Get one | `C3D4E5F6` | GET | `/C3D4E5F6/{activityId}` | ➕ add `getActivity` |
| Update | `D4E5F6A7` | PATCH | `/D4E5F6A7/{activityId}` | ➕ add `updateActivity` |
| Delete | `E5F6A7B8` | DELETE | `/E5F6A7B8/{activityId}` | ➕ add `deleteActivity` |
| Timeline (feed) | `B9C4E2A7` | GET | `/B9C4E2A7?contactId=` | ✅ exists (in hook) |

> Note: `D4E5F6A7` already appears in `activityApi.searchActivityLogs` as a **GET**. The same opaque ID multiplexes by HTTP method (GET = search, PATCH = update one), matching the contract. We add a PATCH method alongside the existing GET — no change to `searchActivityLogs`.

> Endpoint-config convention: unlike SAL-601 (which registered IDs in `API_ENDPOINTS` in `src/lib/utils.ts`), `activityApi.ts` inlines its opaque IDs against `config.apis.main`. We follow the **existing file convention** (inline) for a consistent activity-API surface; the base URL is never hardcoded (always from `config`), satisfying FR-008/CLAUDE.md §5.

### New Files

- `src/components/contact/hooks/useActivityMutations.ts` — `updateActivity(id, {note, metadata})` / `deleteActivity(id)`; native `fetch` + `authToken`; throws on non-ok; thin wrappers over `activityApi`.
- `src/components/contact/cards/DeleteActivityDialog.tsx` — shadcn `AlertDialog` confirmation naming the activity type/snippet, with a delete spinner. Mirrors `DeleteDealDialog`.
- `src/components/contact/cards/NoteTabForm.tsx` — body textarea + occurredAt (Note type).
- `src/components/contact/cards/TaskTabForm.tsx` — body, dueDate, isCompleted checkbox (Task type).
- `src/components/contact/cards/activityFormMapping.ts` — pure helpers: `buildCreatePayload(type, formData)`, `buildEditPatch(type, formData)` (→ `{ note, metadata }`), and `formDataFromActivity(activity)` (pre-fill from a fetched/known activity). Centralises the per-type ↔ payload mapping so create and edit share one source of truth.

### Modified Files

- `src/api/activityApi.ts` — extend `ACTIVITY_TYPES` to include `NOTE`, `TASK`; add `NoteFormData`/`TaskFormData` fields to `LogActivityRequest` (`body`, `dueDate`, `isCompleted` already partially present); add `getActivity`, `listContactActivities`, `updateActivity`, `deleteActivity`; add `ContactActivity` and `UpdateActivityRequest` types.
- `src/components/contact/cards/LogActivityDialog.tsx` → generalise into a `mode: "create" | "edit"` dialog (keep default export + filename to avoid churn; add `mode`, `activity?`, and pre-fill). Re-enable DM tab; add Note + Task tabs; re-enable the commented Notes/body fields; expand the tab grid from `grid-cols-3` to accommodate six tabs (responsive wrap). Edit mode pre-fills via `formDataFromActivity` and submits through `useActivityMutations.updateActivity`.
- `src/components/contact/cards/SimpleTabForm.tsx` — re-enable (used by DM tab: subject + body).
- `src/components/contact/cards/CallTabForm.tsx` / `EmailTabForm.tsx` / `MeetingTabForm.tsx` — re-enable the disabled notes/body fields and a duration input where the contract expects it (`callDurationSeconds`, `meetingDurationSeconds`).
- `src/components/contact/timeline/types.ts` — add optional `activityId?: string` and `isManual?: boolean` (rep-logged discriminator) to `InteractionPayload`; thread through.
- `src/components/contact/hooks/useContactTimelineData.ts` — in the B9C4E2A7 normaliser, surface `activityId` and `isManual` from the raw entry (see research.md for field resolution + fallback).
- `src/components/contact/timeline/TimelineInteractionItem.tsx` — add hover-revealed pencil/trash buttons (shown only when `payload.isManual && payload.activityId`); accept `onEdit`/`onDelete` callbacks.
- `src/components/contact/cards/ContactTimelineFeed.tsx` — own edit/delete dialog state; pass `onEdit`/`onDelete` down; render `LogActivityDialog` (edit mode) + `DeleteActivityDialog`; call `refresh()` on success.

## Key Decisions

- **One dialog, two modes** — generalise the existing `LogActivityDialog` rather than create a parallel `EditActivityDialog`, matching `CreateEditDealModal`. Pre-fill in edit mode; same per-type forms (Assumption A2 — full per-type fidelity).
- **Shared mapping module** — `activityFormMapping.ts` removes the per-type `switch` from the dialog and makes create/edit symmetric and unit-testable. Edit maps primary text → `note`, type-specific fields → `metadata` (replaces).
- **Mutability gate** — affordances appear only when the timeline item carries `activityId` AND `isManual` (FR-009 / Assumption A3). Synced email/meeting cards and CRM interactions stay read-only.
- **Refresh, not optimistic** — call `useContactTimelineData.refresh()` after success; toast on failure (Assumption A6 / FR-010).
- **Six-tab layout** — tab list wraps to two rows on narrow dialog widths; icons: Phone/Mail/Users (existing) + MessageSquare (DM), StickyNote (Note), CheckSquare (Task).

## Risk / Open Items (verify at runtime — see quickstart.md)

- **R1**: Exact raw field for `activityId` and the rep-logged discriminator in B9C4E2A7 output. Fallback: use `GET /B2C3D4E5/contacts/{contactId}/activities` to fetch the rep-logged subset (which returns `activityId`) and match into the feed by id/timestamp.
- **R2**: Whether PATCH `metadata` round-trips type-specific fields losslessly (it *replaces*). Verify field names the server expects inside `metadata`.
- **R3**: Whether the create endpoint accepts `NOTE`/`TASK`/`DM` activityType values (contract says yes). Verify in demo before wiring UI.

## Verification

1. `npx tsc -p tsconfig.app.json --noEmit` → no new errors.
2. `npm run build` → clean.
3. Unit: `npx vitest run tests/tickets/SAL-600` (create payload builders, edit-patch mapping, pre-fill mapping, affordance gating). **No delete-path test** (policy).
4. Manual (demo + prod per ticket): create one of each of the six types; edit a logged activity (pre-fill + save); delete (confirm + cancel); verify icons + read-only synced items show no affordances.
