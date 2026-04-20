# Feature Specification: Mac App Authentication Redirect

**Feature Branch**: `feature/SAL-68-web-app-handle-mac-app-authentica`
**Created**: 2026-04-20
**Status**: Draft
**Ticket**: SAL-68

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mac App User Completes Email Login and Returns to App (Priority: P1)

A SalesLife Mac app user clicks "Sign In" inside the Mac app. The Mac app opens the web login page in a browser, passing a signal that identifies the session as originating from the Mac app. The user enters their email and completes the one-time passcode (OTP) verification. Once authenticated, instead of landing on the web dashboard, the browser hands control back to the Mac app, which receives the session token and establishes the user's session.

**Why this priority**: This is the primary login method for the majority of users. Without it, Mac app users cannot authenticate at all. It is the foundational story that proves the end-to-end loop closes correctly.

**Independent Test**: Open the web login page with the Mac app source indicator in the URL, complete email/OTP login, and verify the browser redirects to the Mac app's custom protocol URL carrying the session token.

**Acceptance Scenarios**:

1. **Given** a user opens the web login page with the Mac app source parameter present, **When** they successfully complete email and OTP verification, **Then** the browser navigates to the Mac app's custom protocol URL (`saleslife://auth/callback`) with the session token included as a URL parameter, instead of redirecting to the web dashboard.
2. **Given** a user opens the web login page with the Mac app source parameter, **When** they enter an incorrect OTP, **Then** the standard error message is shown and no custom protocol redirect occurs.
3. **Given** a user opens the web login page without the Mac app source parameter, **When** they successfully complete login, **Then** they are redirected to the standard web dashboard (no change in behavior).

---

### User Story 2 - Mac App User Completes SAML/SSO Login and Returns to App (Priority: P1)

A Mac app user whose organization uses SAML/SSO clicks "Sign In" in the Mac app. The Mac app opens the web login page with the Mac app source signal. The user enters their email, is routed to their organization's identity provider, completes SSO login there, and is returned to the web app. The web app then redirects them to the Mac app via the custom protocol URL with the session token, rather than loading the web dashboard.

**Why this priority**: Enterprise customers predominantly use SSO. The Mac app source signal must survive the round-trip through an external identity provider (which does not preserve web URL query parameters), so this story validates a critical technical continuity requirement.

**Independent Test**: Open the web login page with the Mac app source parameter, enter an SSO-enabled email, complete SAML authentication at the identity provider, and verify the browser redirects back to the Mac app protocol URL with the session token.

**Acceptance Scenarios**:

1. **Given** the Mac app source parameter is present when the user begins SAML login, **When** the SAML flow completes successfully and the web app receives the callback, **Then** the browser redirects to `saleslife://auth/callback` with the session token — not to the web dashboard.
2. **Given** the Mac app source signal has been captured before the SAML redirect, **When** the identity provider redirects back to the web app (losing the original URL parameters), **Then** the Mac app intent is still recognized and the custom protocol redirect is triggered.
3. **Given** SAML authentication fails, **When** the callback page processes the error, **Then** the user is shown the standard error message and returned to the login page; no Mac app protocol redirect occurs.

---

### User Story 3 - Mac App User Completes Google OAuth Login and Returns to App (Priority: P2)

A Mac app user whose organization uses Google OAuth clicks "Sign In" in the Mac app. The Mac app opens the web login page with the Mac app source signal. The user enters their email, is routed to the Google OAuth page, approves access, and the web app redirects them to the Mac app via the custom protocol URL.

**Why this priority**: Google OAuth is a supported auth method but used by fewer enterprise customers than SAML. The user experience mirrors US1 and US2 but through a different auth provider.

**Independent Test**: Open the web login page with the Mac app source parameter, enter an OAuth-enabled email, complete Google OAuth, and verify the browser redirects to `saleslife://auth/callback` with the session token.

**Acceptance Scenarios**:

1. **Given** the Mac app source parameter is present, **When** the user completes Google OAuth successfully, **Then** the browser redirects to the Mac app protocol URL with the session token.
2. **Given** Google OAuth fails or the user cancels, **Then** the standard error handling is shown and no custom protocol redirect occurs.

---

### User Story 4 - Standard Web Users Are Unaffected (Priority: P1)

A user who visits the web login page directly (not from the Mac app) signs in normally using any supported method. The presence of this new feature must not alter their login experience in any way.

**Why this priority**: Regression risk. Any change to the core auth flow that breaks the web login experience would be a critical incident. This story ensures the feature is strictly additive.

**Independent Test**: Visit the login page without any Mac app source parameter and complete all supported auth flows; verify that each redirects to the web dashboard as before.

**Acceptance Scenarios**:

1. **Given** no Mac app source parameter is present, **When** a user completes any auth method (email/OTP, SAML, Google OAuth), **Then** they are redirected to the standard web dashboard (`/vivi`) as before.
2. **Given** the Mac app source parameter is absent, **When** authentication fails, **Then** the standard error messages and recovery flows are unchanged.

---

### Edge Cases

- What happens when the user already has an active session (token in browser storage) and opens the Mac app login URL? The web app immediately redirects to `saleslife://auth/callback?token=[SESSION_TOKEN]` without showing the login form (see FR-010).
- What happens when the user takes longer than the session/token expiry to complete login after the Mac app initiates the flow? The login should still proceed; the token returned will be the one issued at the moment of successful authentication.
- What happens if the browser blocks or does not support the `saleslife://` custom protocol? The user sees a "Couldn't open the Mac app" message with a prompt to ensure the app is installed and try again (see FR-011).
- What if the Mac app source signal is present but authentication fails partway through (e.g., wrong OTP, locked account)? The custom protocol redirect must NOT fire; standard web error handling applies.
- What if the Mac app source intent is somehow lost between page navigations (e.g., browser session cleared)? The flow falls back to standard web login behavior.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The web login page MUST detect when a login request originates from the Mac app via the designated source parameter in the URL.
- **FR-002**: The Mac app source intent MUST be persisted across all intermediate authentication steps so it survives page navigations and external identity provider redirects that do not preserve URL query parameters.
- **FR-003**: On successful authentication, IF the Mac app source intent is present, the system MUST redirect the browser to the Mac app's registered custom protocol URL using the format `saleslife://auth/callback?token=[SESSION_TOKEN]` — token only, no additional session fields.
- **FR-004**: On successful authentication, IF the Mac app source intent is NOT present, the system MUST redirect the user to the standard web dashboard — identical to current behavior.
- **FR-005**: The custom protocol redirect MUST be triggered ONLY on successful authentication; authentication failures MUST use the existing web error handling and MUST NOT trigger the protocol redirect.
- **FR-006**: The custom protocol redirect MUST work across all currently supported authentication methods: email/OTP, SAML/SSO, and Google OAuth.
- **FR-007**: The session token passed in the custom protocol URL MUST be the same token issued by the backend at the moment of successful authentication.
- **FR-008**: The Mac app source intent MUST be cleared after use to prevent it from affecting subsequent login attempts in the same browser.
- **FR-009**: The web login UI MUST remain visually and functionally unchanged for all users, regardless of whether the Mac app source parameter is present.
- **FR-010**: If the Mac app source intent is present AND a valid session token already exists in the browser, the system MUST immediately redirect to `saleslife://auth/callback?token=[SESSION_TOKEN]` without displaying the login form.
- **FR-011**: If the custom protocol redirect cannot be handled by the browser or OS, the system MUST display a "Couldn't open the Mac app" message prompting the user to ensure the Mac app is installed and to try again.

### Key Entities

- **Mac App Source Intent**: A signal that captures the knowledge that the current login session was initiated by the Mac app. It must survive intermediate navigations and provider redirects within the same browser session.
- **Custom Protocol Redirect URL**: The URL constructed after successful authentication in the format `saleslife://auth/callback?token=[SESSION_TOKEN]` (token only), used to return control from the browser to the Mac app.
- **Session Token**: The authentication credential issued by the backend upon successful login. Passed to the Mac app via the custom protocol URL so the Mac app can establish its session.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Mac app users can complete the full sign-in flow (from Mac app launch to Mac app session established) without any additional steps or visible browser landing pages beyond the standard login experience.
- **SC-002**: 100% of successful authentication events initiated with the Mac app source parameter result in a custom protocol redirect; 0% result in a web dashboard redirect.
- **SC-003**: 100% of successful authentication events without the Mac app source parameter continue to result in a web dashboard redirect (zero regression).
- **SC-004**: The Mac app source intent is correctly preserved and recognized across all three supported authentication methods (email/OTP, SAML/SSO, Google OAuth), including flows that involve an external identity provider redirect.
- **SC-005**: Authentication failure scenarios (wrong OTP, locked account, SAML error, OAuth cancellation) never trigger the custom protocol redirect, regardless of whether the Mac app source parameter was present.
- **SC-006**: After a successful Mac app-initiated login, the Mac app source intent is cleared so that a subsequent web-only login from the same browser is not affected.

---

## Clarifications

### Session 2026-04-20

- Q: What parameters should the `saleslife://auth/callback` URL include beyond the token? → A: Token only — `saleslife://auth/callback?token=AUTH_TOKEN`
- Q: When the Mac app login URL is opened but a valid session already exists in the browser, should login be skipped? → A: Yes — immediately redirect to `saleslife://` with the existing token, no login form shown
- Q: When the browser cannot handle the `saleslife://` protocol, what should the user see? → A: "Couldn't open the Mac app" message with prompt to ensure the app is installed and try again
- Q: Should Mac app-initiated login events be tracked with a distinguishing attribute in analytics? → A: No — standard auth event tracking is sufficient; no additional `source: mac_app` attribute needed

---

## Assumptions

- The Mac app is responsible for registering the `saleslife://` custom URL protocol on the user's system and handling the callback URL when the browser redirects to it.
- The Mac app opens the web login page in the user's default browser (or an embedded browser view) — the web app does not control how the Mac app launches the browser.
- The backend already issues a session token in a format that the Mac app can use directly; no new token type or backend endpoint is required for this feature.
- Only the session token is passed in the callback URL (`?token=...`); no additional session fields are included.
- The `?source=mac_app` query parameter name is the agreed contract between the Mac app and the web app; if this changes, both sides must update together.
- The feature is frontend-only; no backend changes are required.
- No additional analytics attributes are required for Mac app auth events; existing auth event tracking is sufficient.
