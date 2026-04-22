# Research: Admin Configuration — Objection Handling Guidance

**Branch**: `001-objection-handling-admin` | **Date**: 2026-04-22

---

## Decision 1: Admin Routing Pattern

**Decision**: Use the existing `Dashboard` + `initialMenu` pattern — add `/objectionhandling` and `/objectionhandling/:id` routes in `App.tsx` with `initialMenu="objection-handling"`. Dashboard owns all state and passes data + callbacks to child components.

**Rationale**: Every existing admin section (battlecardtemplates, managebattlecards) follows this exact pattern. Deviating would create inconsistency and require a different auth/layout wrapper.

**Alternatives considered**: Standalone page with its own layout — rejected; violates UX consistency requirement and duplicates auth logic.

**Evidence**: `src/App.tsx` lines 359–379 — battlecard routes follow identical structure.

---

## Decision 2: Sidebar Navigation Key & Icon

**Decision**: Use menu key `"objection-handling"` → route `/objectionhandling`. Use the `ShieldAlert` icon from Lucide React (differentiates from `Swords` used for Battlecards, visually implies "alert/defense" without collision).

**Rationale**: Sidebar resolves menu keys to routes and icons via a switch/map in `Sidebar.tsx`. FR-011 requires a clear visual differentiator from Competitor Battlecards. `Swords` is already used for all three battlecard nav items; `ShieldAlert` is unused and semantically appropriate.

**Alternatives considered**: `MessageCircleWarning` (too UX-specific), `AlertTriangle` (generic), `Shield` (too plain) — `ShieldAlert` best fits the "objection defense" metaphor.

---

## Decision 3: Component Structure

**Decision**: Create `src/components/objectionHandling/` directory with these files:
- `ObjectionHandlingList.tsx` — 380px sidebar list, search, Add/Edit/Deactivate actions
- `ObjectionHandlingEdit.tsx` — combined create + edit form pane (full fields, validation, preview toggle, version history)
- `ObjectionHandlingPreview.tsx` — rep guidance card preview panel (rendered within Edit)
- `ObjectionHandlingVersionHistory.tsx` — collapsible version history (rendered within Edit)
- `hooks/useObjectionHandling.ts` — data fetching + CRUD state management

**Rationale**: Mirrors `src/components/battleCardTemplate/` structure. Co-locating hooks in the feature folder follows the project coding standard.

**Alternatives considered**: Splitting create and edit into separate components — rejected; the form fields are identical and sharing one component reduces duplication.

---

## Decision 4: Validation Strategy

**Decision**: Client-side hard validation — Save button is disabled and shows an error banner when:
1. No trigger phrases present
2. All guidance content fields empty
3. Label already exists (checked against in-memory list after each keystroke, confirmed on save)
4. Label field is empty

No Zod/React Hook Form — follow existing pattern (HTML5 + controlled state), since battlecard forms use basic controlled inputs without external validation libraries.

**Rationale**: Per clarification Q2: hard block, no override. Existing admin forms use simple controlled state; introducing Zod for one form would be inconsistent.

---

## Decision 5: Unsaved Changes Guard

**Decision**: Use React Router's `useBlocker` (v6.4+) to intercept navigation and render a custom shadcn/ui `AlertDialog` ("You have unsaved changes. Leave or Stay?").

**Rationale**: Per clarification Q5: custom in-app modal (not browser native). React Router v6 is already in use. `useBlocker` is the idiomatic approach for navigation interception without `window.onbeforeunload`.

**Alternatives considered**: `window.onbeforeunload` — rejected (browser-native, not styled); manual route listening — rejected (fragile with React Router v6).

---

## Decision 6: Concurrent Edit Strategy

**Decision**: Last-write-wins — no optimistic locking, no UI lock state. Backend overwrites with most recent PUT payload. Both writes appear in version history.

**Rationale**: Per clarification Q1. Admin concurrency is very low (single small team). Version history provides full audit trail for recovery. Adding locking UI would require polling or WebSocket subscription — significant complexity for negligible real-world benefit.

---

## Decision 7: API Endpoint IDs

**Decision**: Backend team must provide endpoint IDs for:
- `GET` — list all objection categories
- `POST` — create objection category
- `PUT /{id}` — update objection category
- `PATCH /{id}/status` — toggle active/inactive

Placeholder IDs used in contracts (format matches existing: 8-char hex). Frontend uses `API_ENDPOINTS` lookup from `src/lib/utils.ts` — same as all other API calls.

**Rationale**: All existing API calls use opaque endpoint IDs resolved through `API_ENDPOINTS`. Consistency required.

---

## Decision 8: Version History Display

**Decision**: Per clarification Q3 — collapsible `<details>`-style section at the bottom of the edit view, collapsed by default. Renders a read-only table: Version # | Editor | Timestamp | Fields Changed. Data returned from API as part of the category detail response.

---

## Decision 9: Preview Panel

**Decision**: Inline slide-in panel within the edit view (not a modal). Shows a read-only card styled to match what the rep sees during a live call. Since the rep guidance card design for real-time objection detection is not yet finalized, the preview renders the guidance fields in a structured card format using existing shadcn/ui `Card` components. Mark as "Preview (design subject to change)" until the consumer feature is designed.

**Rationale**: Spec assumption: "preview layout matches card design used by real-time objection detection consumer." Since that feature is not yet built, we implement a best-effort preview.
