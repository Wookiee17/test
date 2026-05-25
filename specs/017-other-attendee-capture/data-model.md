# Data Model — SAL-435 Other Attendee Capture

**Feature**: 017-other-attendee-capture
**Date**: 2026-05-21

Frontend-visible entity changes. All changes are additive to `src/types/index.ts`. The backend's persistence shape lives in SAL-442's territory and is consumed here as the response shape of `POST /F4A3B8C2`.

---

## 1. `MeetingAttendeeModel` (MODIFIED)

**File**: `src/types/index.ts`

**Before**:
```ts
export type MeetingAttendeeModel = {
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeRole: string;
  contactId?: string;
  linkedinUrl?: string;
};
```

**After**:
```ts
export type AttendeeType = "invitee" | "host" | "organizer" | "other";

export type MeetingAttendeeModel = {
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeRole: string;
  contactId?: string;
  linkedinUrl?: string;
  attendeeType?: AttendeeType;  // NEW — absent ↔ treated as "invitee" by rendering
};
```

**Validation**:
- `attendeeType` is optional in the API response shape (backwards-compat).
- The "Other Attendee" pill renders iff `attendeeType === "other"`.

---

## 2. `SurfacedUnknownParticipant` (NEW)

**File**: `src/types/index.ts`

```ts
export type SurfacedUnknownParticipant = {
  name: string;            // e.g. "Jeremy"
  sourceJobId?: string;    // upstream summary job that surfaced this name (for traceability)
  firstSeenAt?: string;    // ISO timestamp the name first appeared in the transcript (display hint)
};
```

**Usage**:
- Optional field on the meeting payload: `surfacedUnknownParticipants?: SurfacedUnknownParticipant[]`.
- Rendered inline inside `AttendeesCard` as "Add as Other Attendee" rows.
- NOT persisted by this story. The surfacing is ephemeral, written by the upstream summary-delivery story.

---

## 3. Meeting payload extension (MODIFIED)

**File**: `src/types/index.ts` — extend the meeting model (already has `attendees: MeetingAttendeeModel[]` at line 609).

Add (optional, additive):
```ts
surfacedUnknownParticipants?: SurfacedUnknownParticipant[];
```

**Validation**:
- Absent or empty array → no surfacing UI in the card (FR-003).
- Each entry MUST have non-empty `name`. Frontend filters out entries with whitespace-only or empty `name`.

---

## 4. `AddOtherAttendeeRequest` (NEW — discriminated union)

**File**: `src/api/attendeesApi.ts`

The API accepts 3 mutually-exclusive request shapes (Paths A / B / C). Modelled as a discriminated union for type-safety at the call site, then flattened to the wire body.

```ts
// Path A — link existing contact as attendee
export interface AddOtherAttendeePathA {
  eventId: string;
  contactId: string;
}

// Path B — find-or-create-by-email
export interface AddOtherAttendeePathB {
  eventId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  linkedinUrl?: string;
}

// Path C — name-only create
export interface AddOtherAttendeePathC {
  eventId: string;
  firstName: string;          // required
  lastName?: string;
  linkedinUrl?: string;
}

export type AddOtherAttendeeRequest =
  | AddOtherAttendeePathA
  | AddOtherAttendeePathB
  | AddOtherAttendeePathC;
```

**Path-selection rule (used by the dialog before calling the API)**:
1. If the user **selected an existing contact** from search results → Path A.
2. Else if the form has a **non-empty email** → Path B.
3. Else → Path C. `firstName` is required by the form's Zod schema; UI prevents submit otherwise.

**Validation (Zod schema for the create-form state)**:
- `firstName`: required, trimmed, min length 1 — UNLESS Path A (existing contact selected) where it is unused.
- `email`: optional; if present, must match a basic email regex.
- `linkedinUrl`: optional; if present, must start with `https://` and contain `linkedin.com`.
- `lastName`: optional, no constraint.

---

## 5. `AddOtherAttendeeResponse` (NEW)

**File**: `src/api/attendeesApi.ts`

```ts
export interface AddOtherAttendeeResponse {
  contactId: string;        // UUID; existing or newly-created
  attendeeId: string;       // UUID of the new attendee-link row on this event
  isContactNew: boolean;    // true → contact created; false → existing matched/linked
}
```

**Invariants** (FR-017):
- Path A always returns `isContactNew: false`.
- Path B may return either.
- Path C always returns `isContactNew: true`.

---

## 6. Render-time derived state

No persisted state changes in IndexedDB / localStorage for this feature. All re-renders happen via TanStack Query invalidation of the meeting-detail query key after a successful create.

---

## 7. Backwards compatibility

- `attendeeType` is optional → existing meetings without the field render exactly as today (no pill).
- `surfacedUnknownParticipants` is optional → existing meetings without it show no surfacing UI.
- No changes to other types.
- No DB or storage migrations on the frontend side. (Per project memory rule: no DB-migration tests; not applicable here regardless since this is frontend-only.)
