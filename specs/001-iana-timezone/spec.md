# Feature Specification: IANA Timezone IDs

**Feature Branch**: `001-iana-timezone`
**Created**: 2026-03-11
**Status**: Draft
**Input**: User description: "Switch timezone format from UTC offset (±HH:MM) to IANA timezone IDs (e.g., 'America/New_York') for login and timezone change detection"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Timezone Sent as IANA ID on Login (Priority: P1)

When a user logs in through any authentication flow (Google OAuth, email OTP, or OAuth loading), the system sends their device's IANA timezone identifier (e.g., "America/New_York", "Asia/Kolkata") to the server instead of the current UTC offset format (e.g., "+05:30").

**Why this priority**: This is the core change. Login is the primary entry point where timezone is first captured. Without this, all other changes are meaningless.

**Independent Test**: Can be tested by logging in through each auth flow and verifying the API call sends an IANA timezone ID string instead of an offset.

**Acceptance Scenarios**:

1. **Given** a user with device timezone "America/New_York", **When** they log in via Google OAuth, **Then** the system sends "America/New_York" as the timezone value to the server.
2. **Given** a user with device timezone "Asia/Kolkata", **When** they verify their OTP code, **Then** the system sends "Asia/Kolkata" as the timezone value to the server.
3. **Given** a user with device timezone "Europe/London", **When** the OAuth loading flow completes, **Then** the system sends "Europe/London" as the timezone value to the server.
4. **Given** any authentication flow, **When** the timezone API call fails, **Then** the login still succeeds without blocking the user.

---

### User Story 2 - Timezone Mismatch Detection Using IANA IDs (Priority: P1)

After login, when the system checks for timezone changes, it compares the stored IANA timezone ID from the server with the device's current IANA timezone ID. If they differ, the user is shown a modal prompting them to update.

**Why this priority**: Equally critical — the mismatch detection must use the same format as the stored value. Without this, the comparison logic would break.

**Independent Test**: Can be tested by simulating a stored timezone of "America/New_York" and a device timezone of "America/Chicago", then verifying the mismatch modal appears.

**Acceptance Scenarios**:

1. **Given** the server stores "America/New_York" and the device timezone is "America/Chicago", **When** the dashboard loads, **Then** the timezone mismatch modal is displayed.
2. **Given** the server stores "Asia/Kolkata" and the device timezone is "Asia/Kolkata", **When** the dashboard loads, **Then** no timezone modal is shown.
3. **Given** the server stores a comma-separated list of IANA timezone IDs, **When** the device timezone matches any one of them, **Then** no modal is shown.
4. **Given** the user previously dismissed the modal in this session, **When** the dashboard re-renders, **Then** the modal is not shown again.

---

### User Story 3 - Timezone Update Modal Displays IANA Names (Priority: P2)

When the timezone mismatch modal is shown, it displays human-readable IANA timezone identifiers instead of UTC offset strings, so the user can clearly identify which timezone they are in and which one the server has stored.

**Why this priority**: This is a UX improvement that follows from the format change. The core functionality works without it, but user comprehension improves with recognizable names.

**Independent Test**: Can be tested by triggering the modal and verifying it shows timezone names like "America/New_York" and "America/Chicago" rather than "UTC+05:30".

**Acceptance Scenarios**:

1. **Given** a timezone mismatch between stored "America/New_York" and device "Europe/London", **When** the modal appears, **Then** it displays the IANA timezone identifiers for both stored and device values.
2. **Given** the user clicks "Update Time Zone", **When** the update API call succeeds, **Then** the device's IANA timezone ID is saved to the server and the modal closes.
3. **Given** the user clicks "Keep Current" (dismiss), **When** they dismiss the modal, **Then** the stored timezone is not changed and the modal does not reappear during this session.

---

### Edge Cases

- What happens when the server returns an old offset-format value (e.g., "+05:30") instead of an IANA ID? Old offset values will be treated as a mismatch, prompting the user to update to the current IANA timezone ID.
- What happens when the IANA timezone ID contains special characters (e.g., "America/Argentina/Buenos_Aires")? The value must be URL-encoded when sent as a query parameter.
- What happens if two different IANA zones share the same offset (e.g., "America/New_York" and "America/Detroit")? They are treated as distinct timezones — this is correct behavior and a key advantage over offsets.
- What happens if the browser returns "UTC" as the timezone? This is a valid IANA identifier and should be sent as-is.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST retrieve the device's IANA timezone identifier (e.g., "America/New_York") using the browser's Intl API or Luxon equivalent.
- **FR-002**: System MUST send the IANA timezone ID as the settingValue parameter when saving the user's timezone on login across all three auth flows (Google OAuth, OTP verification, OAuth loading).
- **FR-003**: System MUST URL-encode the IANA timezone ID when constructing the API query parameter to handle forward slashes and special characters.
- **FR-004**: System MUST compare the stored timezone value from the server against the device's current IANA timezone ID using exact string comparison.
- **FR-005**: System MUST display IANA timezone identifiers in the mismatch modal so users see recognizable timezone names.
- **FR-006**: System MUST send the device's IANA timezone ID when the user clicks "Update Time Zone" in the modal.
- **FR-007**: System MUST NOT block login or dashboard loading if the timezone API call fails; timezone operations remain non-critical.

### Key Entities

- **User Timezone Setting**: The stored timezone preference for a user, identified by a setting ID. Previously stored as a UTC offset string (±HH:MM), now stored as an IANA timezone identifier string (e.g., "America/New_York"). Retrieved and saved via dedicated API endpoints.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All three login flows send an IANA timezone ID (e.g., "America/New_York") instead of an offset string (e.g., "+05:30"), verifiable by inspecting network requests.
- **SC-002**: Timezone mismatch detection correctly identifies differences between IANA timezone IDs, verifiable by testing with different device timezones.
- **SC-003**: The timezone modal displays IANA timezone names instead of UTC offset notation, verifiable by visual inspection.
- **SC-004**: Users in timezones with identical offsets but different IANA IDs (e.g., "America/New_York" vs "America/Detroit") are correctly distinguished.

## Assumptions

- The server/backend accepts IANA timezone ID strings in the same settingValue parameter where it previously accepted offset strings. No backend change is needed.
- All browsers targeted by this application support `Intl.DateTimeFormat().resolvedOptions().timeZone` (Chrome 24+, Firefox 52+, Safari 10+, Edge 12+).
- Luxon's `DateTime.local().zoneName` provides the IANA timezone ID and can be used as the primary method.
- Old offset-format values stored on the server will naturally be replaced as users log in or update their timezone through the modal.
