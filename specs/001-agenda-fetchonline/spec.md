# Feature Specification: Agenda fetchOnline Flag

**Feature Branch**: `001-agenda-fetchonline`
**Created**: 2026-04-02
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fresh Data on Login (Priority: P1)

When a user logs into the application and navigates to the home page, the agenda data is fetched fresh from the online source. This ensures the user always sees up-to-date meetings, contacts, accounts, and deals immediately after logging in, regardless of any previously cached data.

**Why this priority**: This is the core behaviour change. Without it, users may see stale agenda data from a previous session. Getting fresh data on login is the primary business value of this feature.

**Independent Test**: Can be fully tested by logging in and observing that the first home page load triggers a fresh online fetch, and the agenda reflects the latest server data.

**Acceptance Scenarios**:

1. **Given** a user has just completed login, **When** the home page loads for the first time in that session, **Then** the agenda is fetched with the online flag set to true (forcing a live server request)
2. **Given** a user has just logged in, **When** the first agenda fetch completes, **Then** the returned data reflects the most current server state, not cached data from a prior session

---

### User Story 2 - Subsequent Loads Use Cached/Offline Data (Priority: P1)

After the initial post-login fetch, every subsequent agenda fetch within the same session uses the offline/cached mode. This reduces unnecessary server load and improves performance for all repeated home page loads, tab switches, and refreshes within a single session.

**Why this priority**: Equally critical to P1 — without this, every home page visit would hit the server live, defeating the purpose of the caching layer and degrading performance.

**Independent Test**: Can be tested by navigating away from and back to the home page (or refreshing) after the initial post-login load, and confirming that subsequent fetches use offline mode.

**Acceptance Scenarios**:

1. **Given** the initial post-login agenda fetch has already completed, **When** the user navigates away and returns to the home page, **Then** the agenda is fetched with the online flag set to false
2. **Given** the user is on the home page and the page re-renders (e.g., tab switch, in-app navigation, date change), **When** a new agenda fetch is triggered, **Then** the online flag remains false for all subsequent fetches in the session

---

### User Story 3 - Flag Resets on New Login (Priority: P2)

The online fetch flag resets every time a user logs in. Even if the user logs out and back in within the same browser session, the very next home page load after the new login triggers a fresh online fetch again.

**Why this priority**: Ensures the "fresh on login" guarantee holds across multiple login/logout cycles in the same browser session, preventing stale data from carrying over.

**Independent Test**: Can be tested by logging out, logging back in, and confirming the next home page load fetches online again.

**Acceptance Scenarios**:

1. **Given** a user has already browsed the home page in this session, **When** they log out and log back in, **Then** the very next home page load fetches with the online flag set to true
2. **Given** a user logs in for the second time in the same browser session, **When** they perform the second load and third load of the home page, **Then** the second load is online (true) and the third is offline (false)

---

### Edge Cases

- What happens if the user opens the home page in two browser tabs simultaneously after login? Each tab has its own independent in-memory flag — each tab fetches online on its first load. This is acceptable because the API is the same endpoint and duplicate online fetches are preferable to cross-tab coordination complexity.
- What happens if the agenda API call fails on the first (online) fetch? The flag should not be consumed — the next retry should still use online=true until a successful fetch occurs.
- What happens if the user hard-refreshes the browser (F5 / Ctrl+Shift+R)? A hard refresh destroys in-memory state, so the flag resets and the next agenda fetch uses `fetchOnline=true` again. This is the intended behaviour — treat hard refresh the same as a new page load.
- The flag is purely in-memory (module-level variable). No sessionStorage fallback is needed since hard refresh is treated as a fresh load.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST pass `fetchOnline=true` on the first agenda fetch after a user successfully logs in
- **FR-002**: The system MUST pass `fetchOnline=false` on all subsequent agenda fetches within the same session after the first successful fetch
- **FR-003**: The session flag MUST reset to "not yet fetched" state when the `authToken` key is written to localStorage (the canonical login signal, consistent across OAuth, SAML, and OTP flows)
- **FR-004**: The flag state MUST be stored purely in-memory (module-level variable) — it MUST NOT be persisted to localStorage, sessionStorage, IndexedDB, or cookies
- **FR-004b**: A hard browser refresh (F5 / Ctrl+Shift+R) MUST reset the flag, causing the next agenda fetch to use `fetchOnline=true`
- **FR-004c**: Each browser tab maintains its own independent flag — there is no cross-tab coordination; each tab fetches online on its first post-login load
- **FR-005**: If the first online fetch fails (network error or API error), the flag MUST remain in the "not yet fetched" state so the next retry also uses `fetchOnline=true`
- **FR-006**: The flag tracking mechanism MUST work correctly when the user navigates away from and back to the home page within the same session
- **FR-007**: The flag behaviour MUST be consistent regardless of how the home page is reached (direct URL, in-app navigation, browser back/forward)

### Key Entities

- **Session Online Flag**: A transient, in-memory indicator that tracks whether the first post-login agenda fetch has been completed. Attributes: boolean state (fetched / not-yet-fetched). Lifetime: from login until logout or browser tab close.
- **Agenda Fetch Request**: The API call to retrieve agenda data (meetings, contacts, accounts, deals) for a given date. The `fetchOnline` parameter controls whether the server fetches fresh data or returns cached data.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of first home page loads immediately after login send the agenda request with online fetching enabled
- **SC-002**: 100% of subsequent agenda fetches within the same session (after the first successful one) send the request with online fetching disabled
- **SC-003**: After logout and re-login, the very next agenda fetch uses online fetching again — verified in 100% of tested login cycles
- **SC-004**: Zero instances of the online flag persisting across browser sessions or being stored in permanent storage
- **SC-005**: No regression in home page load behaviour — existing agenda display, error handling, and date-based filtering continue to function correctly

## Clarifications

### Session 2026-04-02

- Q: When the user opens a second browser tab, should it also fetch online or use offline mode? → A: Each tab has its own independent in-memory flag; each tab fetches online on first load. Cross-tab coordination is not needed since the same API is called and duplicate online fetches are acceptable.
- Q: After a hard browser refresh (without logout), should the agenda be fetched online or offline? → A: Fetch online again — hard refresh destroys in-memory state, treating it as a new load. Pure in-memory flag is sufficient; no sessionStorage needed.
- Q: What event precisely triggers the flag reset? → A: Auth token written to localStorage (`authToken` key set) — the canonical login signal consistent across all auth flows (OAuth, SAML, OTP).

## Assumptions

- "Login" is defined as the moment the auth token is successfully written to localStorage after an authentication flow completes.
- "Session" is defined as the lifespan of the in-memory flag — it resets on hard refresh, tab close, or new login (authToken written).
- The first "successful" fetch is one that completes without a thrown error; the flag is only consumed after a successful response.
- No UI changes are required — this is a pure data-fetching behaviour change invisible to the user.
- The `fetchOnline` parameter is already supported by the backend API; this feature only adds the client-side logic to set it correctly.
- sessionStorage is not used — the flag is purely in-memory, so hard refresh correctly resets it without any additional cleanup logic.
