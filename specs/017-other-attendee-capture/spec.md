# Feature Specification: Unknown / Uninvited Call Participant — Other Attendee Capture & Contact Flow

**Feature Branch**: `017-other-attendee-capture`
**Created**: 2026-05-21
**Status**: Draft
**Jira**: [SAL-435](https://saleslifejira.atlassian.net/browse/SAL-435) (frontend) ↔ [SAL-442](https://saleslifejira.atlassian.net/browse/SAL-442) (backend create-attendee API)
**Parent Epic**: SAL-1 (Web Application)
**Input**: User description: "Unknown/uninvited call participants who were named in the transcript need a way to be captured as contacts post-meeting and linked to the event as 'other attendees'."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Add an unknown participant as an "Other Attendee" with minimal info (Priority: P1)

After a call ends, the sales rep opens the post-meeting view for that event. The system has identified one or more participants whose names appeared in the transcript but who were not on the original invite. The rep opens the add-contact flow for one of those names, types a name into a search bar, and — when no existing contact matches — creates a new contact using only a first name. The new contact is saved and automatically linked to the event as an "Other Attendee."

**Why this priority**: This is the core JTBD. Without it the user loses relationship context on every call that picks up an unexpected participant. Everything else in this spec is supporting polish around this single flow.

**Independent Test**: On a finished meeting with at least one detected unknown participant, the rep can open the add-contact flow, enter just a first name, hit Save, and see the new contact appear in the event's attendee list tagged "Other Attendee," with no email or last name required.

**Acceptance Scenarios**:

1. **Given** a finished meeting where the transcript named an unknown participant "Jeremy," **When** the rep opens the add-contact flow for that surfaced name, searches "Jeremy," sees no match, types a first name of "Jeremy" only, and saves, **Then** a new contact is created with `isContactNew: true` and an attendee record is created linking that contact to the event with type "other."
2. **Given** the same flow but the rep wants to associate an existing contact instead, **When** the rep searches by name, selects a matching contact from the results, and confirms, **Then** no new contact is created (`isContactNew: false`) and only an attendee record is created linking the existing contact to the event with type "other."
3. **Given** the rep has typed an email along with name, **When** the rep saves, **Then** the backend uses the find-or-create-by-email path (Path B), returning either a newly-created contact (`isContactNew: true`) or a reused contact (`isContactNew: false`), and an attendee record links it to the event.

---

### User Story 2 — See "Other Attendees" distinguished in the event attendee list and findable in the global contact list (Priority: P1)

After other-attendee contacts have been added, the rep returns to the meeting page (or opens a different one). The attendee list visibly distinguishes "Other Attendees" from invited participants by showing a pill or badge labelled "Other Attendee" next to each one. The same contacts also appear in the broader contact list view alongside standard contacts, so the rep can find them later from anywhere in the app.

**Why this priority**: P1 because without the visual distinction the user can't tell who was actually invited vs. who was captured later — losing the original-invite signal. Pairs tightly with Story 1.

**Independent Test**: Add a contact via Story 1. Then reopen the meeting → confirm the attendee row shows an "Other Attendee" pill. Then open the global contact list → confirm the same contact appears in the list with no distinguishing pill (it is a normal contact everywhere except in the context of this event's attendee list).

**Acceptance Scenarios**:

1. **Given** an event with one invited attendee and one other attendee, **When** the rep opens the event attendee list, **Then** the other-attendee row displays an "Other Attendee" pill or badge and the invited-attendee row does not.
2. **Given** a contact was created as an "other attendee" on Event A, **When** the rep opens the global contact list, **Then** the contact appears in the list alongside other contacts with no special pill (the "other" flag is per-attendee-link, not per-contact).
3. **Given** the same contact is added as a regular invitee to a different event, **When** the rep opens that other event's attendee list, **Then** the row for that contact does NOT show the "Other Attendee" pill there.

---

### User Story 3 — Surface unknown participants on the post-meeting view as soon as the summary completes (Priority: P1)

When a call ends, a meeting-summary job is triggered. The frontend subscribes to a WebSocket channel keyed by `call_id` and waits for the completion push. Once the meeting-summary payload arrives, the frontend renders any unknown / uninvited participants the summary surfaces, with a per-name "Add as Other Attendee" entry point. If the WebSocket push doesn't arrive within a reasonable timeout (or the socket isn't available), the frontend falls back to polling the job-status endpoint and ultimately reads the surfaced participants from the eventual completed-summary payload.

**Why this priority**: P1 because Story 1 is unreachable without the surfacing — the rep has nothing to act on if unknown names aren't shown. Tightly coupled to the existing summary pipeline.

**Independent Test**: Trigger a meeting summary for a call where the transcript named an unknown participant. Confirm: (a) WebSocket subscription is opened before the REST trigger fires; (b) when the WS push arrives with matching `job_id`, the unknown participant is rendered with an "Add as Other Attendee" action; (c) if the WS is artificially blocked, polling fallback eventually completes and the same surfacing UI renders from the polled payload.

**Acceptance Scenarios**:

1. **Given** the rep opens the post-meeting view for a just-finished call, **When** the frontend opens the WS, sends `{ action: "subscribe", call_id }`, waits for `onopen`, then triggers the summary REST endpoint, **Then** the REST returns 202 with a `job_id` and the frontend stores it.
2. **Given** the summary completes successfully, **When** the WS pushes `{ type: "meeting_summary", job_id, call_id, status: "completed", payload }` and the `job_id` matches the stored one, **Then** the frontend renders the surfaced unknown participants from the payload.
3. **Given** the WS push has not arrived after 60 seconds, **When** the polling fallback kicks in against the job-status endpoint, **Then** the frontend continues polling until status flips to `completed` or `error`, and reads the final payload (when complete) to render surfacing.
4. **Given** the WS disconnects mid-wait, **When** it reconnects, **Then** the frontend re-sends the `subscribe` message immediately so the in-flight job's eventual push is not missed.
5. **Given** an `error` status arrives (WS push or poll), **When** the frontend receives it, **Then** the surfacing UI shows an error state and offers a retry of the summary trigger.

---

### User Story 4 — Search before create, scoped to the deal/account first (Priority: P2)

When the rep opens the add-contact flow, a search bar is presented before any create form. As the rep types a name, the system searches matching contacts — initially scoped to the contacts associated with the deal/account on this event, with an option to expand the search to all contacts in the org. If a match is found, the rep can pick the existing contact instead of creating a duplicate; if no match, the rep proceeds to the create form.

**Why this priority**: P2 because the flow technically works without scoped search (Story 1 handles the create-only path), but without search-first the rep creates duplicates and the contact database fills with noise.

**Independent Test**: On a meeting tied to Account X, open the add-contact flow and type a name that exists on Account X but also on other accounts. Confirm the Account X match appears first / by default, and there is a visible toggle or button to "Search all contacts" that, when activated, also surfaces matches from other accounts.

**Acceptance Scenarios**:

1. **Given** the meeting is tied to Account A and there is a contact "Jane Doe" associated with Account A and another "Jane Doe" associated with Account B, **When** the rep types "Jane" in the search bar with the default account-scoped search active, **Then** only the Account A match is shown.
2. **Given** the same setup, **When** the rep switches to "Search all contacts," **Then** both matches are shown with their account affiliations visible.
3. **Given** the search returns zero matches, **When** the rep has typed enough characters to satisfy the search, **Then** the UI offers a clear "Create new contact" action prefilled with the typed name.

---

### User Story 5 — Optional LinkedIn enrichment when a full name is available (Priority: P3)

If the rep has provided both a first and last name in the create flow (or selected an existing contact who has a full name but no LinkedIn URL), the system may surface a matching LinkedIn profile suggestion. The rep can optionally accept it to attach LinkedIn data to the contact. LinkedIn enrichment is opt-in and never auto-applied without the rep's confirmation.

**Why this priority**: P3 because it is a nice-to-have enrichment, not core to the JTBD of capturing the attendee. Adds material value but the feature ships meaningfully without it.

**Independent Test**: Create an other-attendee contact with first + last name. If a LinkedIn match is available, confirm the rep sees the suggested profile and a clear opt-in control. Skipping it must save the contact normally without LinkedIn data; accepting it must persist the LinkedIn URL on the contact record.

**Acceptance Scenarios**:

1. **Given** the rep is creating a new other attendee with first name "Jane" and last name "Doe," **When** the create form is shown and a LinkedIn match is found for "Jane Doe," **Then** the rep is shown the suggestion with an explicit accept/skip control.
2. **Given** the rep accepts the LinkedIn suggestion, **When** the contact is saved, **Then** the `linkedinUrl` field is sent in the create-contact request (Path B or C) and persisted on the contact.
3. **Given** the rep skips the LinkedIn suggestion (or no match is found), **When** the contact is saved, **Then** no `linkedinUrl` field is sent and the contact saves without LinkedIn data.

---

### User Story 6 — Update an "Other Attendee" contact later as more info becomes available (Priority: P3)

Once the rep adds an other-attendee with only a first name, they may later learn the full name, email, or LinkedIn URL of that person. The rep can open the contact record from either the event attendee list or the global contact list and update any of those fields. The contact remains linked to the original event as an "other" attendee throughout.

**Why this priority**: P3 because the contact is functional and useful even without further edits — but editing is a baseline expectation and follows the rep's natural workflow as info trickles in.

**Independent Test**: Create an other-attendee with first name only. Reopen the contact from the contact list. Add last name + email + LinkedIn URL and save. Reopen the event attendee list — the contact still shows there with the "Other Attendee" pill, the new fields reflected.

**Acceptance Scenarios**:

1. **Given** an other-attendee contact exists with only a first name, **When** the rep opens the contact, adds a last name + email, and saves, **Then** the contact updates and the attendee-link to the original event is preserved with type "other."
2. **Given** the rep updates a contact's LinkedIn URL after the fact, **When** the save completes, **Then** the change is visible everywhere that contact is rendered (event attendee row, global contact list, contact detail).

---

### Edge Cases

- **No unknown participants surfaced** — If the completed meeting-summary payload yields no unknown participants for an event, the surfacing entry point is not shown for that event. The rep can still manually add an "Other Attendee" via the explicit "Add Other Attendee" action if the existing UI supports it.
- **Surfaced name is ambiguous (multiple people with same first name)** — Search results may include several matches scoped to the account. The rep picks one or chooses to create new. No system disambiguation beyond that.
- **Duplicate add of the same contact to the same event** — If the rep tries to add a contact that is already an attendee on this event (whether as invitee or as "other"), the backend should be idempotent. The frontend renders the existing attendee row and does not create a duplicate. (Frontend assumes the API enforces this.)
- **Email entered matches an existing contact's email** — Path B handles this: the backend returns `isContactNew: false` with the existing contact's ID. The frontend renders this as "matched and linked existing contact," not "created new."
- **Network failure during save** — The create-attendee call fails. The frontend retains the form state and shows an error with a retry control; nothing is created on the backend.
- **Authorization failure (401/403)** — The user's auth token has expired or lacks permission. Frontend shows an appropriate error and prompts re-auth where applicable.
- **LinkedIn enrichment service unavailable** — Suggestion section is hidden gracefully; the create flow continues to work without the optional enrichment.
- **First name with whitespace or unusual characters** — Frontend trims leading/trailing whitespace; the backend accepts it as-is otherwise. (Aligns with the SAL-334 "no name" normalization treatment already shipped.)
- **WebSocket never opens** (corporate firewall, etc.) — Frontend skips the WS subscribe step and goes straight to REST trigger + polling fallback. Surfacing still completes once the poll returns `completed`.
- **WS push arrives before the rep opens the meeting view** — Frontend caches summary-completion state per `call_id` keyed in memory / IndexedDB so re-entering the view immediately renders the surfacing without a re-trigger.
- **Two summary jobs in flight for the same call** (e.g. meeting + cumulative triggered together) — Frontend matches incoming pushes by `job_id`, not by `type`, so each job's payload routes to its own consumer.
- **Polling reveals `error` status** — Surfacing UI shows the error and offers a retry of the summary trigger; the create-Other-Attendee flow remains available via manual entry if the rep already knows the name.
- **Rep deletes or reassigns the event later** — Out of scope. The attendee-link follows whatever rules the existing attendee table enforces.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Surfacing unknown participants — driven by meeting-summary completion

- **FR-001**: System MUST open a WebSocket connection to the summary channel and send a `{ action: "subscribe", call_id }` message, waiting for the socket's `onopen` event, BEFORE triggering the REST summary endpoint. This prevents missed pushes when the backend completes faster than the subscribe roundtrip.
- **FR-002**: System MUST trigger the meeting-summary REST endpoint (`POST /api/v1/41CD5091?callID=<call_id>`) with the `authToken` header, receive a 202 with a `job_id`, and store the `job_id` in component state keyed to the `call_id`.
- **FR-003**: System MUST listen for WS messages and match each incoming message to a stored job by `job_id` (not by `type` alone), since meeting-summary and cumulative-summary jobs may both be in flight for the same `call_id`.
- **FR-004**: When a WS message arrives with `status: "completed"` and a matching `job_id`, System MUST extract the unknown / uninvited participants from the `payload` and render them with a per-name "Add as Other Attendee" entry point.
- **FR-005**: When a WS message arrives with `status: "error"`, System MUST render an error state for the affected surfacing section and offer a retry of the summary trigger.
- **FR-006**: If no WS message has arrived for a stored `job_id` within 60 seconds of the REST 202 response, System MUST fall back to polling `GET /api/v1/D4F29A01?job_id=<job_id>` at a sensible interval (e.g. every 5 seconds) with the `authToken` header.
- **FR-007**: Polling responses return status only, not the full payload. System MUST continue polling until status is `completed` or `error`; on `completed`, System MUST re-fetch / consume the payload from the available source (e.g. the same WS channel if it reconnects, or an alternate endpoint that returns the payload).
- **FR-008**: If the WS connection drops and reconnects while a job is in flight, System MUST immediately resend the `{ action: "subscribe", call_id }` message so the eventual push is delivered. In-flight jobs continue to deliver via this resubscribed channel.
- **FR-009**: System MUST handle the existing API parameter-name inconsistency: meeting-summary trigger uses `callID` (camelCase), cumulative-summary trigger uses `call_id` (snake_case). Frontend code MUST send each correctly per endpoint.
- **FR-010**: System MUST cache the most recent completed surfacing payload per `call_id` so re-entering the post-meeting view does not re-trigger the summary unnecessarily.
- **FR-011**: If no unknown participants are surfaced in the completed payload, System MUST NOT render an empty surfacing UI on that event.

#### Add-contact flow — search first

- **FR-012**: System MUST present a search bar as the first interaction when the rep opens the add-contact flow, before any create-contact form. The search bar MUST be prefilled with the surfaced name when the rep entered the flow from a surfaced unknown participant.
- **FR-013**: System MUST default the search scope to "contacts associated with this event's account / deal."
- **FR-014**: System MUST expose a visible control to expand the search scope to "all contacts in the organization."
- **FR-015**: System MUST display, for each search result, enough info (name, company / account, email if available) for the rep to disambiguate.
- **FR-016**: System MUST offer a "Create new contact" action when zero matches are returned for a non-trivial query, prefilled with the typed name.

#### Add-contact flow — select existing

- **FR-017**: When the rep selects an existing contact from search results, System MUST call `POST /F4A3B8C2` with body `{ eventId, contactId }` (Path A — existing contact, attendee only) and the `authToken` header.
- **FR-018**: When the Path A response returns `isContactNew: false` and an `attendeeId`, System MUST render the contact as a newly-linked attendee on the event with the "Other Attendee" pill, without invoking any create-contact UI.

#### Add-contact flow — create new (minimal info)

- **FR-019**: System MUST accept a single first name as the minimum required input to create a new other-attendee contact (no email, last name, company, or LinkedIn required).
- **FR-020**: When the rep submits a create with name fields only (no email), System MUST call `POST /F4A3B8C2` with body `{ eventId, firstName, lastName?, linkedinUrl? }` (Path C — name only) and the `authToken` header.
- **FR-021**: When the rep submits a create with an email (with or without name), System MUST call `POST /F4A3B8C2` with body `{ eventId, email, firstName?, lastName?, linkedinUrl? }` (Path B — find or create by email) and the `authToken` header.
- **FR-022**: System MUST pass the `authToken` header on every call to the create-attendee endpoint.
- **FR-023**: System MUST trim leading/trailing whitespace from name and email inputs before sending.

#### Response handling

- **FR-024**: System MUST handle all three response cases — Path A always returns `isContactNew: false`; Path B may return `true` (created) or `false` (existing matched by email); Path C always returns `isContactNew: true`.
- **FR-025**: When `isContactNew: true`, System MUST render a confirmation that a new contact was created (and is now in the global contact list).
- **FR-026**: When `isContactNew: false` on Path B, System MUST render a confirmation that an existing contact was matched and linked, not created anew.
- **FR-027**: System MUST display a clear error state on network failure or non-2xx response, retain the form state, and offer a retry.

#### Other Attendee badge & contact list

- **FR-028**: System MUST display an "Other Attendee" pill or badge on each attendee row in the event attendee list where the attendee type is "other."
- **FR-029**: System MUST NOT display the "Other Attendee" pill on attendee rows whose type is anything other than "other" (e.g. invitee, host, organizer).
- **FR-030**: The "Other Attendee" pill is per-attendee-link (per-event), not per-contact. System MUST resolve this from the attendee row's type field, not from the contact record.
- **FR-031**: An "other attendee" contact MUST appear in the global contact list alongside standard contacts, with no visual distinction in that view.

#### LinkedIn enrichment (optional)

- **FR-032**: System MAY surface a LinkedIn match suggestion in the create-contact form when a full name (first + last) is present.
- **FR-033**: LinkedIn enrichment MUST be opt-in — the rep must explicitly accept the suggestion for `linkedinUrl` to be included in the create call.
- **FR-034**: If the LinkedIn suggestion service is unavailable or returns no match, System MUST hide the suggestion control gracefully and not block the create flow.

#### Editability

- **FR-035**: Users MUST be able to update an other-attendee contact's first name, last name, email, and LinkedIn URL from the contact-detail view at any time after creation.
- **FR-036**: Updating a contact MUST NOT change its attendee links — the contact remains linked to the original event as "other."

#### Analytics & observability

- **FR-037**: System MUST emit analytics events (via the existing `trackEvent()` layer) on: opening the add-contact flow, performing a search, expanding scope to all contacts, selecting an existing contact, creating a new contact (with path A / B / C distinguished), accepting / skipping a LinkedIn suggestion, and on summary-WS-push received vs. polling-fallback success.

### Key Entities

- **Event / Meeting** — the call. Has an associated account / deal that scopes the default search. Holds attendee links to contacts, including those of type "other."
- **Contact** — the person record. May or may not have an email, last name, or LinkedIn URL. Same shape whether captured as an "other attendee" or invited as a regular participant.
- **Attendee link** — the row in the event-attendee table tying a Contact to an Event with a type (e.g. invitee, host, other). The "Other Attendee" pill renders from `type = other` on this row.
- **Summary job** — a backend job triggered by the summary REST endpoint, identified by `job_id`. Pushes results via WebSocket; can be queried for status via the poll endpoint. May yield a `meeting_summary` or `cumulative_summary` payload; unknown participants are part of the `meeting_summary` payload.
- **LinkedIn suggestion** — an optional enrichment match returned by an existing enrichment / lookup service when a full name is present. Not persisted directly — only its URL is, and only on rep opt-in.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can capture an unknown attendee end-to-end (surfaced name → search → create with first name only → see "Other Attendee" pill on the event) in **under 30 seconds** from finishing the post-meeting view.
- **SC-002**: **≥ 95%** of "other attendee" save attempts succeed on first submission (excluding clear user errors like blank first name).
- **SC-003**: When the rep searches before creating, the duplicate-creation rate (creating a contact that an existing one would have matched) is **below 5%** of all "other attendee" creates over a 30-day window.
- **SC-004**: In manual UX validation with at least 3 reps, **100%** correctly identify which attendees are "other" vs. "invited" from the event attendee list at first glance (pill is visually unambiguous).
- **SC-005**: **Zero** "other attendee" contacts are created without being linked to an event in the same atomic operation (no orphan contacts from this flow).
- **SC-006**: Path A, B, and C are each exercised correctly by the UI — verifiable via analytics breakdown of saves by path within the first week of release.
- **SC-007**: Meeting-summary delivery is observable: **≥ 95%** of completed summaries reach the frontend via the WS push (vs. the polling fallback) when measured over a normal-network week.

---

## Assumptions

- The backend endpoint `POST /F4A3B8C2` (per SAL-442) is the single endpoint for all three create-attendee paths. Frontend selects the path purely by request-body shape.
- The meeting-summary pipeline already exists and emits unknown / uninvited participant names as part of the completed `meeting_summary` payload. This story consumes that payload — it does not introduce transcript analysis on the frontend.
- The WebSocket channel at `/api/v1/ws/summary` is open by design (no auth header), keyed only by `call_id`. Security is enforced by `call_id` being unguessable.
- The event-attendee table already supports a `type` field whose values include "other" (or equivalent). No schema or contract change is needed beyond what SAL-442 ships.
- LinkedIn enrichment is provided by an existing service the frontend already integrates with (see `linkedinUrl` handling in SAL-334 and the linkedin-edit-issue PR). No new integration is needed for this story.
- Auth for the REST calls is the existing `authToken` header pattern used everywhere else in the app.
- The global contact list and contact-detail views already exist and can render any standard contact — no special treatment needed for contacts created via this flow.
- The post-meeting view exists (per SAL-131 work in flight). The surfacing UI from FR-004 will be a section within that view.
- Polling responses return status only — not the full payload. To render surfacing from a polling-only path, the frontend must obtain the payload from an alternate source (e.g. WS reconnect, or another endpoint that returns the payload by `call_id`). If no such endpoint exists yet, this is a backend dependency flagged for `/clarify`.
- Analytics goes through `trackEvent()` per project standards.

---

## Out of Scope

- Detecting unknown participants from the transcript on the frontend (backend responsibility — the summary pipeline emits them as part of the payload).
- Backend create-attendee endpoint implementation (SAL-442).
- Backend summary-pipeline implementation (existing — covered elsewhere).
- Bulk-add of multiple surfaced unknown participants at once.
- Editing the attendee type after creation (e.g. promoting an "other" to an "invitee").
- Removing an attendee link from this flow (separate delete-attendee flow if it exists).
- Cross-event deduplication suggestions (e.g. "this person looks like someone you added to Event Z last week").
- Mobile-specific layouts beyond what the existing responsive shell provides.

---

## Open Questions for /clarify

The following decisions need confirmation before planning:

1. **UI placement of surfaced unknown participants** — where in the post-meeting view should the surfacing list live? (Standalone card, section under one of the summary tabs, banner, dedicated tab?) Impacts component layout and the SAL-131 post-meeting summary page.
2. **Polling-only payload access** — `GET /api/v1/D4F29A01?job_id=<id>` returns only status, not the payload. If the WS never delivers (e.g. corporate firewall blocks WSS entirely), how does the frontend obtain the completed summary payload to extract unknown participants? Is there a payload-by-`call_id` endpoint, or do we accept that polling-only users miss the surfacing in this story and surface via a different mechanism (e.g. server-rendered into the meeting record on completion)?
3. **"Search all contacts" toggle UX** — is the org-wide expansion a persistent toggle, a "Search more" button after zero-results, or both?
4. **Cumulative-summary surfacing** — does cumulative-summary also surface unknown participants the same way, or is that strictly meeting-summary? The WS channel handles both `type`s, but this story is meeting-summary-driven.
5. **Account scope ambiguity** — for events that have no account / deal association, what is the default search scope? (Org-wide? My contacts? Disabled until the rep types a query?)
