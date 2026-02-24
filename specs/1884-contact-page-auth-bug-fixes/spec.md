# Feature Specification: Contact Page & Auth Bug Fixes

**Feature Branch**: `1884-contact-page-auth-bug-fixes`
**Created**: 2026-02-24
**Status**: Draft
**Input**: User description: "in contact page where we showing interact history and in one card also all bugs are related to that: 1.timing not correct in left panel 2. stage color is not seen correctly if its a calledar icon 3. even when no linkedin show past meetings card if data coming from api 4. in tool tip 'voice note' it should be 'voice message' 5. in otp page icon error in 'back to sign in' currently getting 'â† Back to sign in' 6. in permission for saleslife for 'save changes button border not appearing'"

## User Scenarios & Testing *(mandatory)*

### User Story 1 – Correct Timestamp Display in Contact List Left Panel (Priority: P1)

As a seller scanning the contact list, I want the interaction time chip to show both the relative time *and* the exact clock time (when the interaction is within 24 hours) so that I can quickly judge recency without ambiguity.

**Why this priority**: Showing only "3 hours ago" is less actionable than "3 hours ago • 10:30 AM" when a rep is scheduling same-day follow-ups.

**Independent Test**: Load the contact list with a contact whose latest interaction occurred within the last 24 hours. Verify the left-panel chip shows both the relative label and the exact time in `hh:mm a` format. For interactions older than 24 hours verify only the relative label is shown.

**Acceptance Scenarios**:

1. **Given** a contact whose last interaction was 3 hours ago, **When** the contact list renders, **Then** the left-panel chip shows text like "3 hours ago • 10:30 AM".
2. **Given** a contact whose last interaction was 5 days ago, **When** the contact list renders, **Then** the chip shows only "5 days ago" without an exact time.

---

### User Story 2 – Channel-Specific Icon Color for Calendar Interaction (Priority: P1)

As a seller viewing the contact list, I want each interaction icon to display its own channel-specific color (purple for meetings, cyan for DMs, red for email, etc.) so that I can instantly identify the interaction type at a glance even when stage colors are shown on the adjacent dot.

**Why this priority**: When the calendar icon renders in the same green/yellow/red as the stage dot, the visual cue collapses and the interaction type becomes indistinguishable from stage status.

**Independent Test**: View the contact list with a contact whose latest interaction is a Meeting. Verify the calendar icon is purple, not green/yellow/red, while the stage dot retains the correct stage color.

**Acceptance Scenarios**:

1. **Given** a contact whose latest interaction is a meeting and stage is overdue (red), **When** the list renders, **Then** the stage dot is red AND the calendar icon is purple (#8B5CF6).
2. **Given** a contact whose latest interaction is a DM and stage is future (green), **When** the list renders, **Then** the stage dot is green AND the DM icon is cyan (#06B6D4).
3. **Given** the interaction history card on the contact detail page shows a meeting entry, **Then** the calendar icon renders in purple, not the stage color.

---

### User Story 3 – Past Meetings Card Shown Only When API Returns Data (Priority: P1)

As a seller, I want the Past Meetings card to appear only when the API actually returns meeting records, regardless of whether the contact has a LinkedIn profile, so that empty-state clutter is removed.

**Why this priority**: Displaying "No past meetings found" for every contact without meeting history wastes screen real-estate and trains reps to ignore the card.

**Independent Test**: View a contact page for a contact with no past meetings. Verify the Past Meetings card is absent entirely. Then view a contact with meetings (and no LinkedIn URL) and verify the card appears with the meeting data.

**Acceptance Scenarios**:

1. **Given** a contact with no meetings returned from the API, **When** the contact detail page loads, **Then** the Past Meetings card is not rendered at all.
2. **Given** a contact with no LinkedIn URL but with 2 past meetings from the API, **When** the contact detail page loads, **Then** the Past Meetings card is visible and shows both meetings.

---

### User Story 4 – "Voice Message" Label in Interaction Tooltip (Priority: P1)

As a seller reading interaction tooltips, I want voice interactions labeled "Voice Message" (not "Voice Note") so that the terminology is consistent with the product language used elsewhere in the app.

**Why this priority**: Inconsistent terminology causes confusion when reps discuss interactions in team calls or reference the UI in documentation.

**Independent Test**: Hover over the interaction chip on a contact whose latest interaction is a voice message. Verify the tooltip label reads "Voice Message".

**Acceptance Scenarios**:

1. **Given** a contact whose latest interaction type is `voiceNote` or `voicemessage`, **When** the user hovers the interaction chip, **Then** the tooltip label reads "Voice Message".
2. **Given** the interaction history card shows a voice entry, **Then** the icon tooltip label reads "Voice Message".

---

### User Story 5 – "← Back to sign in" Arrow Renders Correctly on OTP Page (Priority: P1)

As a user on the OTP verification page, I want the "Back to sign in" link to display a clean left-arrow character (←) so that the page looks professional and the navigation intent is clear.

**Why this priority**: A corrupted character (â†) appearing in the UI immediately signals a technical issue to users and damages trust.

**Independent Test**: Navigate to the OTP verification page. Verify the back link reads "← Back to sign in" with a proper left arrow, not the corrupted mojibake string.

**Acceptance Scenarios**:

1. **Given** the user is on the OTP verification page, **When** the page renders, **Then** the back link displays "← Back to sign in" with a correct Unicode left-arrow character.

---

### User Story 6 – Save Changes Button Border Visible in Permissions Popup (Priority: P1)

As an admin configuring feature permissions for an organisation in SalesLife, I want the "Save Changes" button in the permissions popup to have a visible border so that it is clearly distinguishable from the surrounding content and easy to locate.

**Why this priority**: An invisible or borderless button creates UX friction and may lead admins to miss or accidentally skip saving permission changes.

**Independent Test**: Open the Permissions popup for any customer. Verify the "Save Changes" button has a visible border in both its enabled and disabled states.

**Acceptance Scenarios**:

1. **Given** the Permissions popup is open with no pending changes, **When** the Save Changes button is in its disabled state, **Then** the button still shows a visible border.
2. **Given** the admin toggles a view-type assignment, **When** the Save Changes button becomes enabled, **Then** a clear border is visible around the button.

---

### Edge Cases

- Contacts with no `lastActivityTime` should continue showing only the stage dot and "No interactions recorded yet" text; the timing fix must not affect this path.
- If `outreachCooldown` is undefined, the stage dot defaults to green (Future); channel icon must still use its own color, not green.
- When the voice interaction type arrives as `voicemessage` (alternative casing), the label fix must still produce "Voice Message".
- The OTP arrow fix must survive file saves and bundler minification without re-introducing the mojibake character.
- If the Past Meetings API returns an empty `events` array, the card must not render (same as zero-length meetings array).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The contact list left-panel interaction chip MUST display both the relative time label and the exact clock time (formatted as `hh:mm a`) when the latest interaction occurred within the last 24 hours.
- **FR-002**: Each interaction icon in the contact list pill and in the Interaction History card MUST render in its channel-specific color (email=red, DM=cyan, meeting=purple, call=pink, videoNote=amber, voice=green) independently of the stage indicator dot color.
- **FR-003**: The stage indicator dot MUST continue using the stage color (green/yellow/red) based on outreach cooldown or selected stage filter; this must not be affected by the icon color fix.
- **FR-004**: The Past Meetings card on the contact detail page MUST return null (not render) when the meetings API returns an empty result, regardless of whether the contact has a LinkedIn URL.
- **FR-005**: The Past Meetings card MUST render whenever the API returns one or more meetings, even when the contact has no LinkedIn URL configured.
- **FR-006**: Voice interaction entries MUST display the label "Voice Message" in both the contact list hover panel and the Interaction History card, for both `voiceNote` and `voicemessage` type values.
- **FR-007**: The OTP verification page "Back to sign in" button MUST display a proper Unicode left-arrow character (←), not a corrupted byte sequence.
- **FR-008**: The "Save Changes" button in the customer permissions popup MUST have a visible border in both enabled and disabled states.

### Key Entities *(include if feature involves data)*

- **Interaction Entry**: `{ type: InteractionChannel; timestamp: string }` — consumed by both `ContactListSimple` and `InteractionHistoryCard` to render icon, color, label, and time.
- **Stage Indicator**: `{ color: string | null; title: string }` — derived from outreach cooldown; drives the colored dot only, not icon color.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For any contact with a same-day interaction, 100% of rendered contact list rows show both relative and exact time in the left-panel chip without any additional user action.
- **SC-002**: Visual QA confirms every interaction icon (email, DM, meeting, call, video, voice) in the contact list and Interaction History card renders in its designated channel color, not the stage color; zero regressions on stage dot color.
- **SC-003**: For 100% of contacts with zero past meetings, the Past Meetings card does not appear on the contact detail page; for 100% of contacts with at least one meeting (LinkedIn URL present or absent), the card appears.
- **SC-004**: The "Voice Message" label appears in 100% of tooltip/hover interactions for voice-type entries, replacing "Voice Note" everywhere it was previously shown.
- **SC-005**: 100% of test users landing on the OTP verification page see "← Back to sign in" without any corrupted characters across Chrome, Edge, and Safari.
- **SC-006**: The Save Changes button border is visible in both enabled and disabled states under the default SalesLife dark theme; confirmed by visual QA.
