# Feature Specification: Misc UX Bug Fixes

**Feature Branch**: `1886-misc-ux-bug-fixes`
**Created**: 2026-02-24
**Status**: Draft
**Input**: "1. in the User page, we have the sync users button, on success we are showing the default browser alert message. instead of that use our own toast. 2. in the login page, when we are login using email id and clicking on button, on api loading we are disabling the button, show the loading icon in the button also 3. when changing a contact why previously selected tab keep selected dont want that 4. if no linkedin hide dm card"

## User Scenarios & Testing *(mandatory)*

### User Story 1 – Replace Browser Alert with Toast on Sync Users (Priority: P1)

As an admin on the Users page, I want the "Sync Users" button to show an in-app toast on success or failure instead of a native browser `alert()`, so that the feedback matches the rest of the application.

**Independent Test**: Click "Sync Users". Confirm no browser dialog appears. A toast notification appears inside the app for both the success and error paths.

**Acceptance Scenarios**:
1. **Given** the admin clicks "Sync Users" and the API completes, **Then** a success toast appears — no browser `alert()`.
2. **Given** a network error occurs, **Then** a destructive toast appears — no browser `alert()`.

---

### User Story 2 – Loading Spinner on Login Submit Button (Priority: P1)

As a user on the login page, I want the "Continue with Email" button to show a spinning icon while the API is in flight so I have clear visual feedback that my request is processing.

**Independent Test**: Submit a valid email. While the request is in-flight, the button shows a spinning SVG icon and remains disabled. After the call completes, the button returns to its normal state.

**Acceptance Scenarios**:
1. **Given** the user submits an email, **When** `isLoading` is `true`, **Then** the button shows a spinner and "Loading..." text and is disabled.
2. **Given** the API call completes (success or error), **Then** the button returns to "Continue with Email" with no spinner.

---

### User Story 3 – Active Tab Resets When Switching Contacts (Priority: P1)

As a seller, I want the contact detail view to reset to the default state when I click a different contact, so I don't land on a tab that is irrelevant for the newly selected contact.

**Independent Test**: Open contact A, navigate to "Behavioral Intelligence" tab. Click contact B. Verify the view resets to the default (no tab highlighted / first-load view), not "Behavioral Intelligence".

**Acceptance Scenarios**:
1. **Given** the user is on "Behavioral Intelligence" for contact A, **When** they select contact B, **Then** the active tab resets and `isFirstLoad` is `true` (showing all cards).
2. **Given** any tab is active for contact A, **When** contact B is selected, **Then** no previously selected tab persists.

---

### User Story 4 – DM Card Hidden When Contact Has No LinkedIn URL (Priority: P1)

As a seller viewing a contact without a LinkedIn URL, I want the DM card to be hidden so I am not shown a feature I cannot use.

**Independent Test**: Open a contact with no LinkedIn URL. Navigate to "Prospecting Intelligence". Confirm the DMs card does not appear. Open a contact with a LinkedIn URL and confirm the DMs card appears.

**Acceptance Scenarios**:
1. **Given** a contact has no LinkedIn URL, **When** the Prospecting Intelligence tab renders, **Then** the DMs card is not shown.
2. **Given** a contact has a LinkedIn URL, **When** the Prospecting Intelligence tab renders, **Then** the DMs card is shown as normal.

---

## Requirements *(mandatory)*

- **FR-001**: `UserList.tsx` MUST use `toast()` instead of `alert()` for both success and error feedback from `handleImportUsers`.
- **FR-002**: The success toast MUST use the default variant; the error toast MUST use `destructive`.
- **FR-003**: The "Continue with Email" button in `Login.tsx` MUST render a spinning SVG icon when `isLoading` is `true`, matching the pattern in `Verify.tsx`.
- **FR-004**: `ContactTabularView.tsx` MUST reset `activeTab` to `""` and `isFirstLoad` to `true` in the `useEffect` that depends on `selectedContactId`.
- **FR-005**: The DMs card in `getOutreachCards()` MUST require `contactData?.data?.linkedin_url || linkedinFromList` to render.
- **FR-006**: The DMs card in the default contact path MUST also require a LinkedIn URL.

## Success Criteria *(mandatory)*

- **SC-001**: Zero `alert()` calls remain in `UserList.tsx`.
- **SC-002**: The login button shows a spinner during any auth API call (OTP, SAML, OAuth).
- **SC-003**: Clicking a different contact always resets the tab view to the initial state.
- **SC-004**: DMs card is absent for every contact without a LinkedIn URL across both render paths.
