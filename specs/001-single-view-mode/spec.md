# Feature Specification: Single View Mode (Mac App WebView Embedding)

**Feature Branch**: `001-single-view-mode`
**Jira Ticket**: SAL-65
**Created**: 2026-04-20
**Status**: Draft
**Input**: SAL-65 — [WebApp] Loading single view page

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hide Navigation Chrome in Embedded WebView (Priority: P1)

As a Mac app user, when the app opens a web page in an embedded WebView, I want to see only the relevant content area — with no left sidebar, top header, or footer — so the embedded experience is clean and matches the Mac app's native aesthetic.

**Why this priority**: This is the core requirement. Without it, embedded web pages look cluttered and broken inside the Mac app. All other stories depend on this flag being detected and honoured.

**Independent Test**: Load any web page with `?singleView=true` appended to the URL and verify the left sidebar and top header are not rendered. The content fills the full viewport. This alone delivers the clean embedded experience.

**Acceptance Scenarios**:

1. **Given** the web app is loaded with `?singleView=true` in the URL, **When** the page renders, **Then** the left navigation sidebar is not displayed.
2. **Given** the web app is loaded with `?singleView=true`, **When** the page renders, **Then** the top header bar is not displayed.
3. **Given** the web app is loaded with `?singleView=true`, **When** the page renders, **Then** the main content area expands to fill the full available viewport width and height with no layout gaps.
4. **Given** the web app is loaded **without** `?singleView=true`, **When** the page renders, **Then** the left sidebar and top header display as normal — the single view flag must not affect standard browser users.

---

### User Story 2 - Preserve Single View Mode During In-App Navigation (Priority: P1)

As a Mac app user navigating between pages within the WebView (e.g., clicking a contact link from a meeting), I want the singleView flag to persist across navigation so the chrome-free experience is maintained throughout my session.

**Why this priority**: Without param persistence, navigating to any new page would restore the nav chrome, breaking the embedded experience. This is critical for any multi-page flow inside the Mac app.

**Independent Test**: Load a page with `?singleView=true`, click an internal navigation link, and verify the destination page also renders without nav chrome.

**Acceptance Scenarios**:

1. **Given** the user is on a page in singleView mode, **When** they click an internal navigation link, **Then** the destination page also renders without nav chrome.
2. **Given** the user navigates back using browser/WebView back button from a singleView page, **When** the previous page loads, **Then** it also renders without nav chrome.
3. **Given** the user is in singleView mode, **When** they navigate to any supported route, **Then** the singleView behaviour is applied consistently — no page reverts to showing nav chrome.

---

### User Story 3 - Authenticated Content Loads Without Re-Login (Priority: P2)

As a Mac app user whose authentication session is passed through the WebView, I want the embedded web pages to load as my authenticated user without prompting for login, so I have a seamless experience without interruption.

**Why this priority**: Authentication is handled by the Mac app before opening the WebView. The web app must honour the passed auth token and not redirect to login, otherwise the feature is unusable. Lower priority than chrome removal as the auth mechanism is already partially established.

**Independent Test**: Open any authenticated route in the WebView with a valid auth token and `?singleView=true`. Verify the content loads as the correct user without a login prompt.

**Acceptance Scenarios**:

1. **Given** the WebView passes a valid authentication token, **When** the page loads with `?singleView=true`, **Then** the content loads as the authenticated user without prompting for login.
2. **Given** no valid auth token is provided by the WebView, **When** the page loads, **Then** the user is redirected to the login page (existing auth behaviour is preserved).

---

### Edge Cases

- What happens if `singleView` is set to a non-true value (e.g., `?singleView=false`, `?singleView=1`, `?singleView=yes`)? Only the exact string `true` should activate single view mode; all other values should be treated as normal mode.
- What happens if the user opens a URL directly in a browser tab that includes `?singleView=true`? The chrome should be hidden (same behaviour) — no special browser-only guard needed; this is acceptable.
- What happens when the page is deep-linked (e.g., a specific contact ID) and also has `?singleView=true`? The content should load at the correct deep-linked entity with no nav chrome.
- What happens if the route does not exist (404)? The not-found state should render without nav chrome when in singleView mode.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The web app MUST detect the `singleView=true` query parameter on page load and activate single view mode for that session.
- **FR-002**: In single view mode, the left navigation sidebar MUST NOT be rendered or visible — it must not occupy space in the layout.
- **FR-003**: In single view mode, the top header bar MUST NOT be rendered or visible.
- **FR-004**: In single view mode, the main content area MUST expand to occupy the full available viewport without gaps or offsets from hidden nav elements.
- **FR-005**: When single view mode is active, it MUST persist across all internal navigation events (route changes) within the same session.
- **FR-006**: When the web app is accessed without `?singleView=true`, all navigation elements MUST render normally — single view mode MUST NOT affect standard users.
- **FR-007**: Only the exact query parameter value `singleView=true` (case-sensitive) MUST activate single view mode; all other values MUST be treated as normal mode.
- **FR-008**: The existing authentication flow MUST be preserved in single view mode — the web app reads the `authToken` already present in the WebView's localStorage, granting access without re-prompting for login. No changes to the auth mechanism are required.

### Key Entities

- **singleView flag**: A URL query parameter (`singleView=true`) that signals the web app is being rendered inside a Mac app WebView. Drives the conditional visibility of navigation chrome.
- **Navigation Chrome**: The set of UI elements that provide in-app navigation — specifically the left sidebar and top header bar. These are suppressed in single view mode.
- **Session state**: The persisted knowledge that the current session is in single view mode, so that subsequent route changes within the same WebView session maintain the chrome-free behaviour.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When `?singleView=true` is present in the URL, 100% of page renders show no left sidebar and no top header — verified across all major supported routes.
- **SC-002**: When `?singleView=true` is absent, 100% of page renders display the full navigation chrome with no regression.
- **SC-003**: Single view mode persists across 100% of internal navigation events within the same WebView session — no page transition restores nav chrome.
- **SC-004**: Authenticated WebView sessions load content as the correct user in 100% of cases with a valid auth token — no spurious login redirects.
- **SC-005**: The main content area fills the full viewport in single view mode with zero layout gaps or offsets — confirmed visually across the primary supported routes.

---

## Clarifications

### Session 2026-04-20

- Q: How does the Mac app pass the auth token to the WebView? → A: The Mac app uses the auth token already present in the WebView's storage — the web app reads from its existing localStorage `authToken` key as normal; no special token-passing mechanism is needed.
- Q: Should single view mode persist across page reloads? → A: No — the Mac app always includes `?singleView=true` in every URL it opens; the web app has no reload persistence responsibility and uses only in-memory/React state for session tracking.

---

## Assumptions

- The Mac app ensures the WebView already has the `authToken` in localStorage before opening any web page; the web app reads it as normal with no changes to the existing auth flow.
- `singleView=true` is the canonical, agreed-upon parameter name between the Mac app team and the web app team.
- Only the left sidebar and top header bar constitute "navigation chrome" — no other persistent UI elements (e.g., floating action buttons, in-page headers) are considered chrome for this feature.
- There are no footer elements in the current web app that need suppressing; if footers exist, they are considered in-page content.
- The single view session state should survive React Router client-side navigations but does NOT need to survive full page reloads (the Mac app will always include `?singleView=true` in the initial URL).
