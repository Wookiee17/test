# Feature Specification: Expand the email and DM full view in contact timeline

**Feature Branch**: `feature/SAL-596-expand-email-dm-timeline`
**Created**: 2026-06-06
**Status**: Draft
**Jira**: [SAL-596](https://saleslifejira.atlassian.net/browse/SAL-596) (Bug)
**Input**: "[Frontend] Expand the email and DM full view in contact timeline view."

## Overview

SalesLife's Contact Intelligence module surfaces a unified contact activity timeline (calls, LinkedIn DMs, emails). Today reps see only truncated previews of emails and DMs in the timeline, which forces them to switch context to their email client or LinkedIn to read the full message before they can act. This feature lets a sales rep read the complete email body and full DM text — without leaving SalesLife, so they can understand the full conversational context and choose the right follow-up action faster.

## Clarifications

### Session 2026-06-06

- Q: For emails, what should the "full view" be — inline-in-row expansion or the existing modal? → A: Keep the existing email modal/detail dialog as the full-view surface; fix it to show the **complete** body (remove the 2000-char truncation) and fetch the full body from the detail API when opened. No inline-row expansion for emails.
- Q: Which id is passed as `<activity-uuid>` to the `A8B9C0D1` detail endpoint? → A: The email timeline item's primary activity id (`activityId`, falling back to `id`); exact field to be verified against the live payload during `/plan`.
- Q: Is DM full text already in the timeline payload, or does it need a detail fetch? → A: Already in the payload — expanding a DM is a pure UI un-truncate with **no** network call.
- Q: How should the expanded email body be rendered? → A: Sanitized HTML, so formatting (links, lists, emphasis) is preserved.

**Reconciliation with ticket wording**: The ticket says "rendered inline". Per clarification, **emails** present their full body in the existing email detail modal (the email "full view"), now un-truncated and fetched via the detail API; **DMs** are expanded **inline** within the timeline row. The "expand/collapse toggle on each entry" acceptance criterion is satisfied by an inline show-more/show-less toggle on DM entries and the open-full-view (modal) affordance on email entries.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the full email body in the email detail view (Priority: P1)

A sales rep reviewing a contact's activity timeline opens an email entry's full view (the existing email detail modal). The complete email body is fetched from the CRM activity detail API and rendered as sanitized HTML — with no truncation — so they can read the entire message without opening their email client. Today this modal shows a body truncated to ~2000 characters; this story removes that truncation and sources the complete body from the detail API.

**Why this priority**: Email is the primary written channel reps prepare from before calls. Reading complete emails without leaving SalesLife is the core value of this ticket and the most common case. It is independently shippable.

**Independent Test**: Open a contact with at least one email activity, open the email's full view, and confirm the complete email body renders as formatted (sanitized HTML) content matching the source email, with no truncation.

**Acceptance Scenarios**:

1. **Given** a contact timeline with an email activity, **When** the rep opens the email's full view, **Then** the complete email body is retrieved from the detail API and rendered as sanitized HTML with no character-count truncation.
2. **Given** an email whose full body has already been fetched in this session, **When** the rep re-opens its full view, **Then** the body displays without re-fetching (cached for the session).
3. **Given** the rep opens an email's full view, **When** the detail request is in flight, **Then** a loading indicator is shown in the full view until the body arrives.
4. **Given** the rep opens an email's full view, **When** the detail request fails, **Then** an error message with a retry action is shown instead of the body, and the timeline remains usable.
5. **Given** an email body containing HTML, **When** it is rendered, **Then** the markup is sanitized (no script/unsafe content) and formatting such as links, lists, and emphasis is preserved without breaking layout.

---

### User Story 2 - Read the full DM text inline (Priority: P2)

A sales rep sees a LinkedIn DM entry in the timeline whose text is truncated to a couple of lines. They click an expand toggle on the DM entry and the full message text is shown inline without truncation. Clicking again collapses it.

**Why this priority**: DMs complement emails for context but are typically shorter and the full text is already available in the timeline payload (no separate detail fetch required), making this a lower-effort, lower-risk slice that builds on the same expand/collapse interaction as US1.

**Independent Test**: Open a contact with a DM activity whose text exceeds the preview length, click the expand toggle, and confirm the entire DM text renders inline without truncation, then collapses on toggle.

**Acceptance Scenarios**:

1. **Given** a contact timeline with a DM activity whose text is truncated, **When** the rep clicks the expand toggle, **Then** the full DM text is shown inline without truncation.
2. **Given** an expanded DM entry, **When** the rep clicks the collapse toggle, **Then** the entry returns to its truncated preview.
3. **Given** a DM whose full text is already present in the timeline data, **When** the rep expands it, **Then** no additional network request is required to display the full text.

---

### User Story 3 - Clear, discoverable affordances (Priority: P3)

Each DM entry whose text exceeds its preview shows a clear inline "Show more / Show less" toggle, and each email entry shows a clear affordance to open its full view. Reps can tell at a glance which entries have more content to read, and the interaction feels consistent.

**Why this priority**: A consistent affordance improves discoverability and trust, but the underlying expand/full-view behavior (US1/US2) delivers the value; this story polishes the presentation.

**Independent Test**: Verify that DM entries with overflowing text display an inline show-more/less control whose label/icon reflects current state, that DM entries whose text fits do not show a redundant toggle, and that email entries present a clear open-full-view affordance.

**Acceptance Scenarios**:

1. **Given** a DM entry with text longer than the preview, **When** the timeline renders, **Then** an inline expand/collapse toggle is visible on that entry.
2. **Given** an expanded DM entry, **When** it is expanded, **Then** the toggle clearly indicates a collapse action (and vice versa).
3. **Given** a DM entry whose text fits within the preview, **When** the timeline renders, **Then** no expand toggle is shown for that entry.
4. **Given** an email entry, **When** the timeline renders, **Then** a clear affordance to open its full view is shown.

---

### Edge Cases

- **Email body empty or missing after fetch**: Show a neutral "No content available" message inside the expanded area rather than an empty box.
- **Detail request returns 403 (rep not permitted / non-attendee)**: Show an access-denied style message inline, not a generic error; do not break the timeline.
- **Detail request returns 404 (activity not found / deleted upstream)**: Show a "This message is no longer available" inline message.
- **Slow network**: Loading indicator must remain until success or failure; the rest of the timeline stays interactive (expansion is per-entry, non-blocking).
- **Rapid open/close (open email full view then immediately close before fetch resolves)**: A late-arriving response must not render content into a closed full view.
- **Multiple DM entries expanded at once**: Expanding one DM must not collapse another; each DM entry's state is independent.
- **Very long email bodies / HTML email content**: Rendered content must be sanitized and must not break timeline layout (contained, scroll or wrap as appropriate).
- **DM text containing line breaks / multi-paragraph**: Whitespace and line breaks preserved when expanded.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When a rep opens an email activity's full view (the existing email detail modal), the system MUST retrieve the complete email body via the CRM activity detail API (`GET <base>/A8B9C0D1/<activity-uuid>`, authenticated with the `authToken` header), using the email timeline item's primary activity id (`activityId`, falling back to `id`) as `<activity-uuid>`.
- **FR-002**: The email full view MUST render the complete email body with NO character-count truncation (the current ~2000-character cap MUST be removed for the full view).
- **FR-003**: The email body MUST be rendered as sanitized HTML — preserving formatting (links, lists, emphasis) while stripping scripts and unsafe markup — and MUST be contained so it does not break the surrounding layout.
- **FR-004**: The Contact Timeline MUST provide a per-entry inline expand/collapse toggle on each DM activity whose text exceeds its preview, displaying the full DM text without truncation when expanded and preserving line breaks. Expanding a DM MUST NOT trigger a network request (full text is already present in the timeline payload).
- **FR-005**: While an email detail request is in flight, the system MUST display a loading state within the email full view.
- **FR-006**: If an email detail request fails, the system MUST display an error state with a retry action in the full view, and MUST keep the rest of the timeline usable.
- **FR-007**: The system MUST retain a previously fetched email body for the session so re-opening the same email's full view does not trigger a redundant fetch.
- **FR-008**: Each DM entry's expand/collapse state MUST be independent — expanding or collapsing one DM MUST NOT change the state of any other entry.
- **FR-009**: The inline DM expand toggle MUST only appear on DM entries whose text exceeds the preview; DM entries that fully fit MUST NOT show a redundant toggle.
- **FR-010**: The DM toggle MUST visually indicate its current state (show more vs show less); email entries MUST present a clear affordance to open the full view.
- **FR-011**: The feature MUST function in both staging and production environments, using the environment-configured API base (no hardcoded URLs).
- **FR-012**: The feature MUST handle permission and not-found responses (e.g., 403 / 404) from the detail API with clear, non-destructive messaging in the full view rather than a generic failure.
- **FR-013**: A late-arriving detail response MUST NOT render content into a full view the rep has since closed.

### Key Entities

- **Timeline Email Activity**: An email shown in the contact timeline. Preview attributes: subject, sender, timestamp, short preview. Full attributes (fetched on expand): complete email body. Identified by an activity id used as the detail lookup key.
- **Timeline DM Activity**: A LinkedIn direct message shown in the contact timeline. Attributes: message text (full text available in timeline data), direction/sender, timestamp.
- **Activity Detail Response**: The CRM activity detail returned by the detail endpoint for an email activity, containing the complete email body (and any associated metadata needed to render it).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can read the complete body of an email without navigating away from SalesLife, by opening the email's full view (one action), with the body shown in full and no truncation.
- **SC-002**: A rep can read the full text of a DM in the contact timeline without truncation, in a single click (inline expand).
- **SC-003**: 100% of DM entries with text longer than their preview present a working inline expand/collapse toggle, and 100% of email entries present a working open-full-view affordance.
- **SC-004**: When opening an email's full view, a loading indicator appears within 1 second, and the full body (or a clear error with retry) is shown once the request resolves.
- **SC-005**: Expanding or collapsing one DM entry never alters the state of another (verified across at least 3 simultaneously expanded DM entries).
- **SC-006**: The feature behaves identically in staging and production (verified in both environments before sign-off).
- **SC-007**: Re-opening the full view of an email already viewed in the same session shows the body with no additional fetch.

## Assumptions

- **(Resolved in clarify)** The email timeline item's primary activity id (`activityId`, falling back to `id`) is passed as `<activity-uuid>` to the `A8B9C0D1` detail endpoint; exact field verified against the live payload during `/plan`.
- **(Resolved in clarify)** The detail endpoint (`A8B9C0D1`) is required only for **email** full bodies; DM full text is already present in the existing timeline payload and needs no separate fetch.
- **(Resolved in clarify)** Emails use the existing email detail **modal** as the full-view surface (un-truncated + detail-API-sourced); DMs use **inline** expand/collapse in the timeline row.
- **(Resolved in clarify)** The email body is rendered as **sanitized HTML** to preserve formatting.
- Existing `authToken` fetch patterns (per `src/api/activityApi.ts`) and environment config (`src/config/env.ts`) are reused; no new auth or config mechanism is introduced.
- This is a frontend-only change; the detail API already exists and is unchanged.
- No deletes and no DB migrations are involved (per project test rules).

## Out of Scope

- Replying to, forwarding, or composing emails/DMs from the timeline.
- Rendering email attachments or downloading them.
- Changes to non-email/non-DM timeline entries (calls, meetings, notes, tasks).
- Server-side / API changes to the detail endpoint.
- Threaded reply expansion beyond what the detail response already provides.
