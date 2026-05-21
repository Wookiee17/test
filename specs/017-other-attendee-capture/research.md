# Research — SAL-435 Other Attendee Capture

**Feature**: 017-other-attendee-capture
**Date**: 2026-05-21

This document resolves all "NEEDS CLARIFICATION" from the Technical Context section of [plan.md](./plan.md) and records the rationale.

---

## R1. Where do surfaced unknown participants live on the meeting payload?

**Decision**: Add an optional field `surfacedUnknownParticipants?: SurfacedUnknownParticipant[]` to the meeting model. Read from the existing meeting-detail payload that the post-meeting view already loads.

**Rationale**:
- The summary-delivery story (separate ticket) writes the surfaced names into the meeting/summary payload via the existing data path.
- No new endpoint needed for this story.
- Optional field — meetings without the field behave exactly as today.

**Alternatives considered**:
- Dedicated endpoint to fetch surfacing per `call_id` → adds a backend dep; rejected as out of scope.
- Read directly from the WS push → covered by the separate summary-delivery story, not this one.

---

## R2. Does `MeetingAttendeeModel` already have an attendee `type` field?

**Decision**: No. Extend the existing model with `attendeeType?: "invitee" | "host" | "organizer" | "other"`.

**Rationale**:
- Current model at [src/types/index.ts:625-632](../../src/types/index.ts#L625) has `attendeeId`, `attendeeName`, `attendeeEmail`, `attendeeRole`, `contactId`, `linkedinUrl`. No `type` discriminator.
- `attendeeRole` is a free-text role string (e.g. "VP of Sales"), not the attendee-list classification — keeping them separate avoids overloading.
- Optional field defaults to `invitee` semantics if missing, preserving backwards compatibility with existing meetings.

**Alternatives considered**:
- Reuse `attendeeRole` and check string === `"other"` → rejected (overloads a role-title field with a different concept; brittle across i18n).
- Add a boolean `isOtherAttendee` → rejected (closes the door on future types like `host`/`organizer`).

---

## R3. Where does the attendee list render today?

**Decision**: Inline within [MeetingDetail.tsx:540-560](../../src/components/meetings/MeetingDetail.tsx#L540) (avatar group of up to 3 + "+N more" overflow). Extract into a new `AttendeesCard.tsx` and swap the MeetingDetail call-site to render the new component.

**Rationale**:
- Single render site, easy to refactor.
- The new card needs to host the "+" icon (top-right) AND the surfaced-name strip — both new concerns that don't belong in MeetingDetail's body.
- Keeps MeetingDetail leaner (it is already 1900+ lines).

**Alternatives considered**:
- Keep inline and just sprinkle the new bits in → rejected (worsens MeetingDetail bloat; harder to test in isolation).
- Add as a tab on the post-meeting page → rejected at /clarify (user chose card + "+" icon).

---

## R4. Contact search endpoint

**Decision**: Reuse the existing contact-list/search endpoint accessed via `VITE_API_ENDPOINT_GET_CONTACTS` (already declared in `env.ts:40`). Pass query params:
- `q` — the search string
- `accountId` — present when scope is "This account"
- `ownerId` — set to current user ID when scope is "My Contacts" (account-less events)
- (no scope params) — when scope is "All contacts"

**Rationale**:
- No new endpoint needed.
- Existing search infrastructure on the contacts API already supports these filters.

**Alternatives considered**:
- Build a new "attendee-search" endpoint → rejected (no backend ticket to depend on; YAGNI).
- Client-side filter of a full contact list → rejected (won't scale; current contact lists already paginate).

---

## R5. LinkedIn enrichment service

**Decision**: Reuse the existing enrichment call path. The enrichment trigger fires when the create form has both `firstName` and `lastName` set. If a match is returned, the suggestion control renders next to the form. Persisting on opt-in passes the URL via the create-attendee request body (`linkedinUrl` field on Path B / Path C).

**Rationale**:
- SAL-334 (just merged) and the linkedin-edit-issue PR already wire LinkedIn enrichment for contact edits — same service.
- Keeps this story zero-new-integrations.

**Alternatives considered**:
- Always enrich (no opt-in) → rejected (FR-026 mandates opt-in).
- Build a new enrichment hook → rejected (duplication).

---

## R6. Should the "Add" dialog reuse `LogActivityDialog` or any existing create modal?

**Decision**: No. Create a new dedicated `AddOtherAttendeeDialog.tsx` under `src/components/meetings/cards/`.

**Rationale**:
- Existing `LogActivityDialog` is for logging activities (calls/emails/meetings/etc.), not for capturing attendees.
- The search-first interaction model (then choose: link existing OR create new with Path B or Path C body switching) is unique to this story.
- A new dedicated dialog is also easier to E2E test than retrofitting into a shared one.

**Alternatives considered**:
- Inline form inside the Attendees card → rejected (search results would clutter the card; modal is the cleaner pattern matching shadcn/ui Dialog norms in this codebase).
- Reuse `MeetingTabForm` / `CallTabForm` from `src/components/contact/cards/` → rejected (different shape; those are for activity-tab inputs, not attendee creation).

---

## R7. Form library / validation

**Decision**: React Hook Form 7.53 + Zod 3.23 (both already deps).

**Rationale**:
- Project standard.
- Zod schema cleanly expresses "firstName required, all else optional, email must be valid if present, linkedinUrl must look like a URL if present."

**Alternatives considered**:
- Plain `useState` form → rejected (we already pay the RHF cost; better validation integration).
- Formik → not in deps; rejected.

---

## R8. Toast / success-error feedback

**Decision**: `sonner` (`^1.5.0`, already in deps). Use the project's existing `Toast` wrapper in `src/components/common/Toast`.

**Rationale**:
- Standard across the app.
- Non-blocking; matches the create-then-confirm pattern in other flows.

---

## R9. Endpoint ID handling — F4A3B8C2

**Decision**:
- Add `VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE` to the `EnvConfig` interface in `env.ts`.
- Add it to the `requiredEnvVars` array.
- Add `API_ENDPOINTS.createOtherAttendee` to `src/lib/utils.ts` reading from `config.endpoints.createOtherAttendee`.
- The actual opaque ID (`F4A3B8C2`) is set per environment in the `.env.*` files (not committed).

**Rationale**:
- Matches the project's "endpoint IDs live in env vars" convention (seen elsewhere in `env.ts`).
- Keeps the ID swappable per environment without code changes.

---

## R10. Caching & invalidation strategy

**Decision**: TanStack Query mutation invalidates the meeting-detail query key on success, causing the Attendees card to re-render with the newly-linked attendee. Optimistic update is not added in v1.

**Rationale**:
- Simpler; the create round-trip is fast (< 2 s under normal network).
- Optimistic update adds a rollback code path for failures that isn't worth the complexity for v1.

**Alternatives considered**:
- Optimistic update → deferred to a follow-up if user feedback says the perceived wait is noticeable.
- Manual local cache push → rejected (TanStack invalidation is the project standard).

---

## R11. Testing approach

**Decision**:
- **Unit (Vitest 4)**: test `attendeesApi.ts` request-body shape per path (A/B/C), header inclusion, error normalization. Test the path-selection helper that decides A vs B vs C from the form state.
- **E2E (Playwright)**: one happy-path spec exercising the full flow on a staging meeting (surfaced name → search → no match → create with first name only → see pill). One spec for the existing-contact branch (Path A) and one for the email-path-B branch.

**Rationale**:
- Project convention.
- Project memory rule: **no DELETE tests, no DB-migration tests** — neither applies here.

---

## Resolved

All NEEDS CLARIFICATION items are resolved. Ready for Phase 1 → tasks.
