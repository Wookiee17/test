# Feature Specification: Timeline Activity Drawer UI

**Feature Branch**: `001-activity-drawer-ui`
**Created**: 2026-04-29
**Updated**: 2026-05-01
**Status**: Draft — Revised
**Jira**: SAL-232
**Input**: UI polish for People You Know, ELT, and People You Should Know cards on the Deal page: hide owner pill, make activity badges display-only (no click interaction), fix missing activity counters, and add "No name" fallback for contacts without names.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Refreshed Activity Badge Icons in People You Know (Priority: P1)

As a sales representative, I can see distinct, intuitive icons for email sent and email received on each contact row in the "People You Know" card, so I can instantly identify communication direction at a glance.

**Why this priority**: The current UI uses the same generic mail icon in two different colors for sent vs. received — this is ambiguous. Clearer iconography is the visual foundation for the entire feature.

**Independent Test**: Open any deal page with contacts in the "People You Know" card. Confirm email-sent shows a send/outgoing icon in blue, and email-received shows an inbox/incoming icon in amber. No drawer interaction required.

**Acceptance Scenarios**:

1. **Given** a deal page with contacts that have activity stats, **When** the People You Know card loads, **Then** email-sent stat shows an outgoing (send/paper-plane) icon in blue and email-received shows an incoming (inbox/down-arrow) icon in amber.
2. **Given** a contact with zero email-sent count, **When** the People You Know card loads, **Then** the stat still displays `0` with the outgoing email icon.
3. **Given** a contact with no activity stats at all, **When** the People You Know card loads, **Then** no stat row is rendered for that contact (existing behaviour preserved).

---

### User Story 2 - Activity Badges are Display-Only (No Click Interaction) (Priority: P0 — Replaces Original US-2)

> **SPEC REVISION (2026-05-01)**: The original US-2 planned a left-side activity drawer that opened on badge click. This has been **removed**. Activity badges (email, DM, events counters) are now display-only — clicking them must not open any modal, drawer, or sheet.

As a sales representative, I can see activity counters on each contact row in People You Know and ELT cards without accidentally triggering any overlay or navigation, so the card remains focused and scannable.

**Why this priority**: The existing modal/drawer open on badge click causes unwanted interruptions. Removing click interaction is required before any further polish.

**Independent Test**: Click any activity counter badge (email, DM, meetings) on any contact in People You Know or ELT. Confirm no modal, no drawer, no sheet, and no page navigation occurs. Badges remain visible and styled identically.

**Acceptance Scenarios**:

1. **Given** a contact row with activity stats, **When** I click the email-sent counter, **Then** nothing opens (no modal, no drawer, no sheet).
2. **Given** a contact row with activity stats, **When** I click the email-received counter, **Then** nothing opens.
3. **Given** a contact row with activity stats, **When** I click the DM counter, **Then** nothing opens.
4. **Given** a contact row with activity stats, **When** I click the meetings/events counter, **Then** nothing opens.
5. **Given** activity badges have no click handler, **When** I hover over a badge, **Then** the cursor does not change to a pointer (badges are not styled as interactive).
6. **Given** any badge is clicked, **When** the click event fires, **Then** the contact row's navigation to the contact detail page does NOT trigger either (propagation handled).

---

### User Story 3 - Activity Badges on People You Should Know (ELT) Card (Priority: P2)

As a sales representative, I can see and interact with the same activity badge row on contacts in the "People You Should Know (ELT)" card, so I have consistent access to communication history across both contact cards on the deal page.

**Why this priority**: Extends the P1 drawer to the ELT card with no new patterns required — pure consistency win.

**Independent Test**: Open a deal page with ELT contacts. Confirm each ELT contact row shows the activity badge row. Click a badge — the same left-side drawer opens with the correct heading.

**Acceptance Scenarios**:

1. **Given** the ELT card has contacts with activity data, **When** the card loads, **Then** each contact row shows the same four activity badge stats (email sent, received, DM, events).
2. **Given** an ELT contact badge is clicked, **Then** behaviour is identical to People You Know card.
3. **Given** an ELT contact has no activity data, **When** the card loads, **Then** no stat row is shown for that contact.

---

### User Story 4 - Rename Events to "Past Activity" + Contact Filter (Priority: P2)

As a sales representative, the existing "Events" card is renamed "Past Activity" and when I click a contact's activity badge, it filters to show only that contact's events, so I can review their meeting history in context.

**Why this priority**: A simple rename + filter on an existing card with no new API work — high value, low effort.

**Independent Test**: Open a deal page. Confirm the card formerly titled "Events" now reads "Past Activity." Click any contact badge — heading updates to "Past Activity — {Name}" with an X chip. Click X — resets to "Past Activity" showing all events.

**Acceptance Scenarios**:

1. **Given** the deal page loads, **When** the Events card renders, **Then** its heading reads "Past Activity" (renamed from "Events").
2. **Given** a contact badge is clicked, **When** the filter activates, **Then** the "Past Activity" heading updates to "Past Activity — {Name}" with a dismissable chip (X).
3. **Given** the filter is active, **When** the user clicks the X chip, **Then** the card reverts to showing all events with heading "Past Activity".
4. **Given** the filter chip X is clicked, **Then** the activity drawer does NOT reopen.
5. **Given** this phase, **Then** "Future Events" is NOT added — deferred.

---

### User Story 5 - Hide Owner Pill in People You Know (Priority: P0)

As a sales representative, I no longer see an "owner" role pill badge (e.g., "Jason", "Owner") next to a contact's name in the People You Know card, so the row is cleaner and focuses on the contact's own name and activity data.

**Why this priority**: The owner pill is visual noise that incorrectly implies role context. Removing it declutters the card.

**Independent Test**: Open any deal page with the People You Know card. Confirm no role/owner badge appears next to any contact name. All other row content (avatar, name, email, activity counters) must be unchanged.

**Acceptance Scenarios**:

1. **Given** the People You Know card renders a contact who previously showed an owner pill, **When** the card loads, **Then** no pill, badge, or chip appears next to the contact name.
2. **Given** the owner pill is hidden, **When** the card renders, **Then** the contact's name, email, and activity counters all remain visible and correctly positioned.

---

### User Story 6 - Fix Missing Activity Counters in People You Know (Priority: P0)

As a sales representative, every contact in the People You Know card that has activity data shows its activity counters, so I have consistent visibility into communication history across all contacts.

**Why this priority**: Some contacts currently show `0 0 0 0` counters while others show no counter row at all — this is a data-lookup bug, not intentional behaviour.

**Independent Test**: Open a deal page with multiple contacts in People You Know. Confirm that every contact with available activity data (even all-zero counts) shows the counter row. Identify any contact whose counter row is missing despite having data in the activity map.

**Acceptance Scenarios**:

1. **Given** a contact whose activity data exists in the contact-activities map keyed by contact ID, **When** People You Know renders, **Then** the counter row is visible for that contact.
2. **Given** a contact whose ID is used to look up activity stats, **When** the lookup returns all-zero counts, **Then** the counter row still renders (showing `0 0 0 0`).
3. **Given** a contact with no entry in the activity map at all, **When** People You Know renders, **Then** no counter row is shown for that contact (existing intentional behaviour preserved).
4. **Given** a contact whose activity data is keyed by email rather than ID, **When** the lookup runs, **Then** the system falls back to email-based lookup so the counter row renders correctly.

---

### User Story 7 - "No Name" Fallback for Nameless Contacts (Priority: P1)

As a sales representative, when a contact in People You Know, ELT, or People You Should Know has no name (null, undefined, or empty string), the name field shows "No name" in grey/muted text, so I can identify the card slot without seeing a blank.

**Why this priority**: Blank name fields are visually confusing and hard to scan; a styled fallback makes the absence of data explicit.

**Independent Test**: Open any deal page. For any contact row where the name field would be blank, confirm the text "No name" appears in a muted/grey colour. For contacts with real names, confirm nothing changes.

**Acceptance Scenarios**:

1. **Given** a contact with `name: null`, `name: undefined`, or `name: ""` in People You Know, **When** the row renders, **Then** the name field shows "No name" in muted/grey text.
2. **Given** the same condition in ELT (People You Should Know) card, **When** the row renders, **Then** "No name" appears in muted/grey text.
3. **Given** the same condition in People You Should Know card, **When** the row renders, **Then** "No name" appears in muted/grey text.
4. **Given** a contact with a real name, **When** the row renders, **Then** the name renders unchanged (no "No name" shown).
5. **Given** "No name" is displayed, **When** the contact also has an email address, **Then** the email address still displays normally below the name.

---

### Edge Cases

- What happens when a contact has no `id`? No activity badges are rendered for that contact row (unchanged).
- What happens when activity data is still loading? Badge stats show a loading placeholder (unchanged).
- What happens when activity lookup key is by email vs ID? Fall back to email-based lookup (US-6 fix).
- What happens when all three card sections have a nameless contact? All three show "No name" in grey (US-7 covers all three sections).
- What happens when the owner pill removal causes layout shift? Adjacent elements (name, email) must reflow cleanly — no whitespace gaps.

---

## Requirements *(mandatory)*

### Functional Requirements

> **REVISION NOTE (2026-05-01)**: FR-004 through FR-015 (drawer interaction, API fetch, timeline) are **removed**. FR-016–FR-022 from original spec are **deferred**. New requirements FR-023–FR-035 replace them.

#### Retained (from original spec)

- **FR-001**: The People You Know card MUST replace the outgoing-email icon with a send/outgoing-style icon in blue for "email sent" activity count.
- **FR-002**: The People You Know card MUST replace the incoming-email icon with an inbox/incoming-style icon in amber for "email received" activity count.
- **FR-003**: DM (purple) and Events (orange) icons in People You Know card MUST remain visually unchanged.

#### New Requirements (2026-05-01 revision)

- **FR-023**: Activity counter badges in People You Know MUST have all `onClick` handlers removed — badges are display-only.
- **FR-024**: Activity counter badges in ELT (`peopleYouShouldKnow`) and Suggested People from Org (`suggestedPeopleFromOrg`) MUST have all `onClick` handlers removed — badges are display-only.
- **FR-025**: Clicking an activity counter badge MUST NOT open any modal, drawer, or sheet.
- **FR-026**: The cursor style on activity counter badges MUST NOT be `pointer` — they must not appear interactive.
- **FR-027**: The owner pill/role badge (showing names like "Jason", "Owner", or any role label) MUST be removed from every contact row in the People You Know card.
- **FR-028**: Removing the owner pill MUST NOT affect the visibility or layout of: avatar, contact name, email address, or activity counter row.
- **FR-029**: The activity counter lookup for People You Know MUST use the contact's `id` as the primary key into `contactActivities` map.
- **FR-030**: For People You Know only — if no entry is found by `id`, the lookup MUST fall back to the contact's `email` as the secondary key.
- **FR-030b**: For ELT (`peopleYouShouldKnow`) and Suggested People (`suggestedPeopleFromOrg`) — the lookup uses `id` only (no email fallback); these sections have a different data shape (`KeyPersonnel`) and the email field may not be reliably present.
- **FR-031**: Every contact with an entry in `contactActivities` (by ID, or by email for People You Know) MUST render the activity counter row — even when all counts are zero.
- **FR-032**: Contacts with no entry in `contactActivities` (after all applicable lookups) MUST NOT render the activity counter row (preserves existing intentional behaviour).
- **FR-033**: In the People You Know card, when a contact's name is `null`, `undefined`, or an empty string, the name field MUST display the text "No name".
- **FR-034**: In the ELT card (`peopleYouShouldKnow`), when a contact's name is `null`, `undefined`, or empty, the name field MUST display "No name".
- **FR-035**: In the Suggested People from Org card (`suggestedPeopleFromOrg`), when a contact's name is `null`, `undefined`, or empty, the name field MUST display "No name".
- **FR-036**: The "No name" fallback text MUST be styled with a muted/grey colour (e.g., `text-muted-foreground`) to visually distinguish it from real contact names.

### Key Entities

- **ContactActivityStat**: Per-contact counts by activity type (emails sent, received, DMs, meetings). Already available in the deal page data layer.
- **ActivityDrawerSelection**: The active drawer state — selected contact (id + name) and activity type. Drives both the drawer content and the timeline filter.
- **ActivityItem**: A single communication record shown in the drawer — includes type, timestamp, preview text, and a deep-link to the full item.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

> **REVISION (2026-05-01)**: SC-001, SC-002, SC-004, SC-005, SC-006 removed (drawer/filter deferred). New success criteria replace them.

- **SC-003**: Email sent and email received badges are visually distinct by icon shape (not just color) — confirmed by visual review.
- **SC-007**: Clicking any activity counter badge does not navigate away from the deal page or open any overlay.
- **SC-008**: The owner pill/badge is absent from all People You Know contact rows after the change.
- **SC-009**: Every contact in People You Know, ELT, and People You Should Know that has an entry in the activity map renders its counter row — no silent omissions.
- **SC-010**: Every nameless contact in all three card sections shows "No name" in muted text — no blank name fields remain.

---

## Assumptions

- Activity data (`contactActivities[person.id]`) is already fetched at deal page load and cached — counts are available immediately.
- ELT card contacts also have `contactActivities` data under the same map keyed by contact ID.
- The drawer / timeline feature (original US-2) is fully deferred — no new API endpoint is needed for this phase.
- The existing "Deal Activities" card in DealView is a separate component and MUST NOT be touched by this feature.
- For People You Know: `contactActivities` lookup uses ID first, email as fallback. For ELT and Suggested People sections: ID-only lookup (no email fallback — `KeyPersonnel` type does not guarantee an `email` field).
- The owner pill in People You Know is a JSX element (span/div with a role label string) that can be removed without any API change.
- "No name" fallback is pure UI — no API change required; the data field is simply empty/null.
- All three sections (`peopleYouKnow`, `peopleYouShouldKnow`, `suggestedPeopleFromOrg`) receive all 4 changes: owner pill removal, display-only badges, counter lookup fix, and "No name" fallback. The ELT and Suggested People sections share the `KeyPersonnel` type.
- Renaming "Events" → "Past Activity" and the drawer/filter feature (original US-3, US-4) are deferred to a future phase.

## Clarifications

### Session 2026-04-29

- Q: For the drawer individual item list — use existing data, new API, or UI shell only? → A: Drawer shows a TIMELINE of activity items (not a shell). Existing "Deal Activities" card is separate and must not be touched.
- Q: Where does the drawer timeline item data come from? → A: New API call at deal page load returning per-contact activity items, cached for the session (no re-fetch on each drawer open).
- Q: Should "Past Activity" / "Future Events" be new sections or modify existing? → A: Rename existing "Events" card to "Past Activity" + add contact filter chip. "Future Events" is deferred.

### Session 2026-05-01

- Q: Which card sections should receive all 4 changes (owner pill, display-only badges, counter fix, "No name" fallback) — ELT only, or all three sections? → A: All three — People You Know (`peopleYouKnow`), ELT (`peopleYouShouldKnow`), and Suggested People from Org (`suggestedPeopleFromOrg`).
- Q: Should the ID → email fallback for activity counter lookup also apply to ELT and Suggested People sections? → A: No — ELT and Suggested People use ID-only lookup; email fallback applies to People You Know only (different data shape, `KeyPersonnel` type).
