# Feature Specification: Unknown / Uninvited Call Participant — Other Attendee Capture & Contact Flow

**Feature Branch**: `017-other-attendee-capture`
**Created**: 2026-05-21
**Status**: Draft
**Jira**: [SAL-435](https://saleslifejira.atlassian.net/browse/SAL-435) (frontend) ↔ [SAL-442](https://saleslifejira.atlassian.net/browse/SAL-442) (backend create-attendee API)
**Parent Epic**: SAL-1 (Web Application)
**Input**: User description: "Unknown/uninvited call participants who were named in the transcript need a way to be captured as contacts post-meeting and linked to the event as 'other attendees'."

---

## Clarifications

### Session 2026-05-21

- Q: Where in the post-meeting view should the surfacing list and add-attendee entry point live? → A: Inside the existing event **Attendees card**; the card gets a **"+" icon on the top-right** that opens the add-Other-Attendee flow. Surfaced unknown names render inline within the same card.
- Q: How does the rep expand search scope from "this account" to "all contacts"? → A: **Both** — a persistent toggle on the search bar (visible from the start) **and** a contextual "Search all contacts" CTA in the zero-results empty state.
- Q: Does this story own the WebSocket subscribe / REST trigger / poll-fallback flow that delivers the meeting-summary payload? → A: **No.** The summary-delivery mechanism (WS subscribe, REST trigger, poll fallback, `job_id` matching, reconnect resubscribe) is owned by a **separate story** and tracked separately. This story consumes the already-delivered meeting/summary payload via whatever data layer the post-meeting view already uses; if surfaced unknown participants are present in that payload, they render inline in the Attendees card.
- Q: For events with no account / deal association, what is the default search scope? → A: **Default to "My Contacts"** (contacts owned by the current rep) with the persistent toggle offering "All contacts" as the expansion. The "This account" toggle option is hidden for account-less events (since there is no account to scope to).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Add an unknown participant as an "Other Attendee" with minimal info (Priority: P1)

After a call ends, the sales rep opens the post-meeting view for that event. If the meeting payload includes one or more unknown / uninvited participants surfaced by the summary pipeline, they appear inline in the Attendees card with a per-name "Add as Other Attendee" entry point. The rep can also tap a **"+" icon** on the top-right of the Attendees card to open the same flow at any time (without a surfaced name). The rep types a name into a search bar, and — when no existing contact matches — creates a new contact using only a first name. The new contact is saved and automatically linked to the event as an "Other Attendee."

**Why this priority**: This is the core JTBD. Without it the user loses relationship context on every call that picks up an unexpected participant. Everything else in this spec is supporting polish around this single flow.

**Independent Test**: On a finished meeting (with or without a surfaced unknown participant), the rep can open the add-contact flow via the "+" icon on the Attendees card, enter just a first name, hit Save, and see the new contact appear in the Attendees card tagged "Other Attendee," with no email or last name required.

**Acceptance Scenarios**:

1. **Given** a finished meeting where the transcript named an unknown participant "Jeremy" (surfaced in the meeting payload), **When** the rep clicks the "Add as Other Attendee" entry point next to the surfaced "Jeremy" in the Attendees card, searches "Jeremy," sees no match, types first name "Jeremy" only, and saves, **Then** a new contact is created with `isContactNew: true` and an attendee record is created linking that contact to the event with type "other."
2. **Given** the same flow but the rep wants to associate an existing contact instead, **When** the rep searches by name, selects a matching contact from the results, and confirms, **Then** no new contact is created (`isContactNew: false`) and only an attendee record is created linking the existing contact to the event with type "other."
3. **Given** the rep has typed an email along with name, **When** the rep saves, **Then** the backend uses the find-or-create-by-email path (Path B), returning either a newly-created contact (`isContactNew: true`) or a reused contact (`isContactNew: false`), and an attendee record links it to the event.
4. **Given** no surfaced unknown participant is present (or the rep wants to add someone else), **When** the rep clicks the **"+" icon on the top-right of the Attendees card**, **Then** the same add-Other-Attendee flow opens with an empty search bar and no prefilled name.

---

### User Story 2 — See "Other Attendees" distinguished in the Attendees card and findable in the global contact list (Priority: P1)

After other-attendee contacts have been added, the rep returns to the meeting page (or opens a different one). The Attendees card visibly distinguishes "Other Attendees" from invited participants by showing a pill or badge labelled "Other Attendee" next to each one. The same contacts also appear in the broader contact list view alongside standard contacts, so the rep can find them later from anywhere in the app.

**Why this priority**: P1 because without the visual distinction the user can't tell who was actually invited vs. who was captured later — losing the original-invite signal. Pairs tightly with Story 1.

**Independent Test**: Add a contact via Story 1. Then reopen the meeting → confirm the attendee row in the Attendees card shows an "Other Attendee" pill. Then open the global contact list → confirm the same contact appears there as a normal contact (no pill).

**Acceptance Scenarios**:

1. **Given** an event with one invited attendee and one other attendee, **When** the rep opens the Attendees card on the post-meeting view, **Then** the other-attendee row displays an "Other Attendee" pill or badge and the invited-attendee row does not.
2. **Given** a contact was created as an "other attendee" on Event A, **When** the rep opens the global contact list, **Then** the contact appears in the list alongside other contacts with no special pill (the "other" flag is per-attendee-link, not per-contact).
3. **Given** the same contact is added as a regular invitee to a different event, **When** the rep opens that other event's Attendees card, **Then** the row for that contact does NOT show the "Other Attendee" pill there.

---

### User Story 3 — Search before create, scoped to the deal/account first (Priority: P2)

When the rep opens the add-contact flow, a search bar is presented before any create form. As the rep types a name, the system searches matching contacts — initially scoped to the contacts associated with the deal/account on this event, with an option to expand the search to all contacts in the org. If a match is found, the rep can pick the existing contact instead of creating a duplicate; if no match, the rep proceeds to the create form.

**Why this priority**: P2 because the flow technically works without scoped search (Story 1 handles the create-only path), but without search-first the rep creates duplicates and the contact database fills with noise.

**Independent Test**: On a meeting tied to Account X, open the add-contact flow and type a name that exists on Account X but also on other accounts. Confirm the Account X match appears by default, and there is a visible toggle in the search bar to switch to "All contacts." Also confirm a "Search all contacts" CTA appears in the zero-results empty state when a query returns no account-scoped matches.

**Acceptance Scenarios**:

1. **Given** the meeting is tied to Account A and there is a contact "Jane Doe" associated with Account A and another "Jane Doe" associated with Account B, **When** the rep types "Jane" in the search bar with the default account-scoped search active, **Then** only the Account A match is shown.
2. **Given** the same setup, **When** the rep switches the persistent scope toggle to "All contacts," **Then** both matches are shown with their account affiliations visible.
3. **Given** the search returns zero matches in the account-scoped mode, **When** the rep sees the zero-results empty state, **Then** a **"Search all contacts"** CTA is presented alongside the existing "Create new contact" action; clicking the CTA re-runs the search org-wide.

---

### User Story 4 — Optional LinkedIn enrichment when a full name is available (Priority: P3)

If the rep has provided both a first and last name in the create flow (or selected an existing contact who has a full name but no LinkedIn URL), the system may surface a matching LinkedIn profile suggestion. The rep can optionally accept it to attach LinkedIn data to the contact. LinkedIn enrichment is opt-in and never auto-applied without the rep's confirmation.

**Why this priority**: P3 because it is a nice-to-have enrichment, not core to the JTBD of capturing the attendee. Adds material value but the feature ships meaningfully without it.

**Independent Test**: Create an other-attendee contact with first + last name. If a LinkedIn match is available, confirm the rep sees the suggested profile and a clear opt-in control. Skipping it must save the contact normally without LinkedIn data; accepting it must persist the LinkedIn URL on the contact record.

**Acceptance Scenarios**:

1. **Given** the rep is creating a new other attendee with first name "Jane" and last name "Doe," **When** the create form is shown and a LinkedIn match is found for "Jane Doe," **Then** the rep is shown the suggestion with an explicit accept/skip control.
2. **Given** the rep accepts the LinkedIn suggestion, **When** the contact is saved, **Then** the `linkedinUrl` field is sent in the create-contact request (Path B or C) and persisted on the contact.
3. **Given** the rep skips the LinkedIn suggestion (or no match is found), **When** the contact is saved, **Then** no `linkedinUrl` field is sent and the contact saves without LinkedIn data.

---

### User Story 5 — Update an "Other Attendee" contact later as more info becomes available (Priority: P3)

Once the rep adds an other-attendee with only a first name, they may later learn the full name, email, or LinkedIn URL of that person. The rep can open the contact record from either the event Attendees card or the global contact list and update any of those fields. The contact remains linked to the original event as an "other" attendee throughout.

**Why this priority**: P3 because the contact is functional and useful even without further edits — but editing is a baseline expectation and follows the rep's natural workflow as info trickles in.

**Independent Test**: Create an other-attendee with first name only. Reopen the contact from the contact list. Add last name + email + LinkedIn URL and save. Reopen the event Attendees card — the contact still shows there with the "Other Attendee" pill, the new fields reflected.

**Acceptance Scenarios**:

1. **Given** an other-attendee contact exists with only a first name, **When** the rep opens the contact, adds a last name + email, and saves, **Then** the contact updates and the attendee-link to the original event is preserved with type "other."
2. **Given** the rep updates a contact's LinkedIn URL after the fact, **When** the save completes, **Then** the change is visible everywhere that contact is rendered (Attendees card row, global contact list, contact detail).

---

### Edge Cases

- **No unknown participants surfaced in the meeting payload** — The Attendees card renders only the existing attendees. The "+" icon on the top-right of the card remains visible and functional, letting the rep manually open the add-Other-Attendee flow without any prefilled name.
- **Surfaced name is ambiguous (multiple people with same first name)** — Search results may include several matches scoped to the account. The rep picks one or chooses to create new. No system disambiguation beyond that.
- **Duplicate add of the same contact to the same event** — If the rep tries to add a contact that is already an attendee on this event (whether as invitee or as "other"), the backend should be idempotent. The frontend renders the existing attendee row and does not create a duplicate. (Frontend assumes the API enforces this.)
- **Email entered matches an existing contact's email** — Path B handles this: the backend returns `isContactNew: false` with the existing contact's ID. The frontend renders this as "matched and linked existing contact," not "created new."
- **Network failure during save** — The create-attendee call fails. The frontend retains the form state and shows an error with a retry control; nothing is created on the backend.
- **Authorization failure (401/403)** — The user's auth token has expired or lacks permission. Frontend shows an appropriate error and prompts re-auth where applicable.
- **LinkedIn enrichment service unavailable** — Suggestion section is hidden gracefully; the create flow continues to work without the optional enrichment.
- **First name with whitespace or unusual characters** — Frontend trims leading/trailing whitespace; the backend accepts it as-is otherwise. (Aligns with the SAL-334 "no name" normalization treatment already shipped.)
- **Search returns zero account-scoped matches** — Empty state shows two side-by-side actions: "Search all contacts" CTA (re-runs the search org-wide) and "Create new contact" (jumps to the create form prefilled with the typed name).
- **Event has no account / deal association** — Default search scope is **"My Contacts"** (current rep's contacts). The persistent toggle hides the "This account" option and offers only "My Contacts / All contacts." Zero-results CTA still works to expand to org-wide.
- **Rep deletes or reassigns the event later** — Out of scope. The attendee-link follows whatever rules the existing attendee table enforces.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Attendees card — surfacing & entry point

- **FR-001**: System MUST render an **"+" icon on the top-right corner of the Attendees card** on the post-meeting view. Clicking the icon MUST open the add-Other-Attendee flow with an empty search bar (no prefilled name).
- **FR-002**: If the meeting payload (already available on the post-meeting view via the existing meeting/summary data layer) includes surfaced unknown / uninvited participants, System MUST render each surfaced name inline inside the Attendees card with a per-name "Add as Other Attendee" entry point. Clicking the entry point MUST open the add-Other-Attendee flow with the surfaced name prefilled in the search bar.
- **FR-003**: If the meeting payload contains no surfaced unknown participants, System MUST NOT render any surfacing UI inside the Attendees card; the card renders only existing attendees and the "+" icon remains visible.
- **FR-004**: This story does NOT subscribe to WebSockets, trigger the summary REST endpoint, or implement the poll fallback. Delivery of the meeting/summary payload is an **upstream dependency** owned by a separate story; this feature is purely a consumer of whatever data the post-meeting view already loads.

#### Add-contact flow — search first

- **FR-005**: System MUST present a search bar as the first interaction when the rep opens the add-contact flow, before any create-contact form. The search bar MUST be prefilled with the surfaced name when the rep entered the flow from a surfaced unknown participant; empty otherwise (e.g. when the rep clicked the "+" icon).
- **FR-006**: System MUST default the search scope to "contacts associated with this event's account / deal" when the event has an account/deal. For account-less events, System MUST default the scope to **"My Contacts"** (the current rep's contacts) instead.
- **FR-007**: System MUST expose two pathways to expand the search scope to "all contacts in the organization": (a) a **persistent scope toggle** on the search bar (e.g. "This account / All contacts" — or "My Contacts / All contacts" for account-less events) visible from the start; AND (b) a **contextual "Search all contacts" CTA** rendered in the zero-results empty state. Both pathways MUST result in the same expanded-scope search behavior. For account-less events, the "This account" option MUST be hidden from the toggle (only "My Contacts / All contacts" is shown).
- **FR-008**: System MUST display, for each search result, enough info (name, company / account, email if available) for the rep to disambiguate.
- **FR-009**: System MUST offer a "Create new contact" action when zero matches are returned for a non-trivial query, prefilled with the typed name.

#### Add-contact flow — select existing

- **FR-010**: When the rep selects an existing contact from search results, System MUST call `POST /F4A3B8C2` with body `{ eventId, contactId }` (Path A — existing contact, attendee only) and the `authToken` header.
- **FR-011**: When the Path A response returns `isContactNew: false` and an `attendeeId`, System MUST render the contact as a newly-linked attendee on the event with the "Other Attendee" pill, without invoking any create-contact UI.

#### Add-contact flow — create new (minimal info)

- **FR-012**: System MUST accept a single first name as the minimum required input to create a new other-attendee contact (no email, last name, company, or LinkedIn required).
- **FR-013**: When the rep submits a create with name fields only (no email), System MUST call `POST /F4A3B8C2` with body `{ eventId, firstName, lastName?, linkedinUrl? }` (Path C — name only) and the `authToken` header.
- **FR-014**: When the rep submits a create with an email (with or without name), System MUST call `POST /F4A3B8C2` with body `{ eventId, email, firstName?, lastName?, linkedinUrl? }` (Path B — find or create by email) and the `authToken` header.
- **FR-015**: System MUST pass the `authToken` header on every call to the create-attendee endpoint.
- **FR-016**: System MUST trim leading/trailing whitespace from name and email inputs before sending.

#### Response handling

- **FR-017**: System MUST handle all three response cases — Path A always returns `isContactNew: false`; Path B may return `true` (created) or `false` (existing matched by email); Path C always returns `isContactNew: true`.
- **FR-018**: When `isContactNew: true`, System MUST render a confirmation that a new contact was created (and is now in the global contact list).
- **FR-019**: When `isContactNew: false` on Path B, System MUST render a confirmation that an existing contact was matched and linked, not created anew.
- **FR-020**: System MUST display a clear error state on network failure or non-2xx response, retain the form state, and offer a retry.

#### Other Attendee badge & contact list

- **FR-021**: System MUST display an "Other Attendee" pill or badge on each row in the Attendees card where the attendee type is "other."
- **FR-022**: System MUST NOT display the "Other Attendee" pill on attendee rows whose type is anything other than "other" (e.g. invitee, host, organizer).
- **FR-023**: The "Other Attendee" pill is per-attendee-link (per-event), not per-contact. System MUST resolve this from the attendee row's type field, not from the contact record.
- **FR-024**: An "other attendee" contact MUST appear in the global contact list alongside standard contacts, with no visual distinction in that view.

#### LinkedIn enrichment (optional)

- **FR-025**: System MAY surface a LinkedIn match suggestion in the create-contact form when a full name (first + last) is present.
- **FR-026**: LinkedIn enrichment MUST be opt-in — the rep must explicitly accept the suggestion for `linkedinUrl` to be included in the create call.
- **FR-027**: If the LinkedIn suggestion service is unavailable or returns no match, System MUST hide the suggestion control gracefully and not block the create flow.

#### Editability

- **FR-028**: Users MUST be able to update an other-attendee contact's first name, last name, email, and LinkedIn URL from the contact-detail view at any time after creation.
- **FR-029**: Updating a contact MUST NOT change its attendee links — the contact remains linked to the original event as "other."

#### Analytics & observability

- **FR-030**: System MUST emit analytics events (via the existing `trackEvent()` layer) on: opening the add-contact flow (via "+" icon vs. via a surfaced name), performing a search, toggling scope to "all contacts", using the zero-results "Search all contacts" CTA, selecting an existing contact, creating a new contact (with path A / B / C distinguished), accepting / skipping a LinkedIn suggestion.

### Key Entities

- **Event / Meeting** — the call. Has an associated account / deal that scopes the default search. Holds attendee links to contacts, including those of type "other." Its loaded payload may include a list of "surfaced unknown participants" produced upstream by the summary pipeline.
- **Contact** — the person record. May or may not have an email, last name, or LinkedIn URL. Same shape whether captured as an "other attendee" or invited as a regular participant.
- **Attendee link** — the row in the event-attendee table tying a Contact to an Event with a type (e.g. invitee, host, other). The "Other Attendee" pill renders from `type = other` on this row.
- **Surfaced unknown participant** — an entry in the meeting payload (delivered upstream) representing a name from the transcript with no contact record on the event. Used purely as a render hint inside the Attendees card with an "Add as Other Attendee" action. Not persisted by this feature.
- **LinkedIn suggestion** — an optional enrichment match returned by an existing enrichment / lookup service when a full name is present. Not persisted directly — only its URL is, and only on rep opt-in.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can capture an attendee end-to-end (open via "+" icon or surfaced name → search → create with first name only → see "Other Attendee" pill on the event) in **under 30 seconds** from the post-meeting view.
- **SC-002**: **≥ 95%** of "other attendee" save attempts succeed on first submission (excluding clear user errors like blank first name).
- **SC-003**: When the rep searches before creating, the duplicate-creation rate (creating a contact that an existing one would have matched) is **below 5%** of all "other attendee" creates over a 30-day window.
- **SC-004**: In manual UX validation with at least 3 reps, **100%** correctly identify which attendees are "other" vs. "invited" from the Attendees card at first glance (pill is visually unambiguous).
- **SC-005**: **Zero** "other attendee" contacts are created without being linked to an event in the same atomic operation (no orphan contacts from this flow).
- **SC-006**: Path A, B, and C are each exercised correctly by the UI — verifiable via analytics breakdown of saves by path within the first week of release.

---

## Assumptions

- The backend endpoint `POST /F4A3B8C2` (per SAL-442) is the single endpoint for all three create-attendee paths. Frontend selects the path purely by request-body shape.
- Delivery of the meeting / summary payload (including surfaced unknown participants when present) is handled by a **separate, upstream story** — not this one. This feature is purely a consumer of whatever data the post-meeting view already loads. WebSocket subscription, REST summary trigger, and poll fallback are all out of scope here.
- The event-attendee table already supports a `type` field whose values include "other" (or equivalent). No schema or contract change is needed beyond what SAL-442 ships.
- LinkedIn enrichment is provided by an existing service the frontend already integrates with (see `linkedinUrl` handling in SAL-334 and the linkedin-edit-issue PR). No new integration is needed for this story.
- Auth for the REST calls is the existing `authToken` header pattern used everywhere else in the app.
- The global contact list and contact-detail views already exist and can render any standard contact — no special treatment needed for contacts created via this flow.
- The post-meeting view exists (per SAL-131 work in flight) and renders an Attendees card. The "+" icon and inline surfaced-name rendering are added inside that existing card.
- Analytics goes through `trackEvent()` per project standards.

---

## Out of Scope

- WebSocket subscription, REST summary trigger, and poll fallback — owned by a separate story (referred to here as the "summary delivery" story).
- Backend create-attendee endpoint implementation (SAL-442).
- Detection of unknown participants from the transcript (backend / summary pipeline).
- Bulk-add of multiple surfaced unknown participants at once.
- Editing the attendee type after creation (e.g. promoting an "other" to an "invitee").
- Removing an attendee link from this flow (separate delete-attendee flow if it exists).
- Cross-event deduplication suggestions (e.g. "this person looks like someone you added to Event Z last week").
- Mobile-specific layouts beyond what the existing responsive shell provides.

