# Feature Specification: Live Version Sync Prompt

**Feature Branch**: `1878-version-refresh`  
**Created**: 2026-02-09  
**Status**: Draft  
**Input**: User description: "use /A9F1C2D3 -> to get the live version if verison is change inform user to refresh the page to get the latest updates and clear all cache and local data that we clearing when version change -all ready present please check , you can get save current version some where and check with resonce of /A9F1C2D3 -> to get the live version everytime route change"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Stay on the latest build (Priority: P1)

Sales reps need assurance that the UI reflects the most current deploy. When they navigate through different CRM areas, the app should automatically verify whether their client bundle matches the live version and immediately prompt them to refresh if it does not.

**Why this priority**: Prevents users from working with outdated data or missing hotfixes, which has direct impact on revenue workflows.

**Independent Test**: Simulate a version mismatch by overriding the cached version, navigate to a new route, and verify that a refresh prompt appears before the user continues.

**Acceptance Scenarios**:

1. **Given** the cached version differs from the value returned by `/A9F1C2D3`, **When** a user changes routes, **Then** the UI blocks interaction and explains that a refresh is required to load the latest updates.
2. **Given** versions match, **When** the user keeps browsing, **Then** no prompt appears and navigation remains uninterrupted.

---

### User Story 2 - Automatic cache hygiene (Priority: P2)

When a mismatch is detected, all cached data, session-local storage, and derived computations that depend on the previous build should be cleared automatically so the reload starts from a clean state.

**Why this priority**: Ensures that stale data or broken caches do not persist after a required refresh, limiting user errors and support issues.

**Independent Test**: Trigger the mismatch flow, accept the refresh, and confirm that caches flagged in the existing "version change" routine are cleared before the page reloads.

**Acceptance Scenarios**:

1. **Given** the refresh prompt is acknowledged, **When** the internal cleanup routine runs, **Then** all storage buckets that are normally cleared for version bumps are wiped prior to reloading.
2. **Given** a user dismisses the prompt (if dismissal is allowed), **When** they attempt to continue work, **Then** they are reminded that action is blocked until refresh is completed.

---

### User Story 3 - Transparent fallback messaging (Priority: P3)

If the version check cannot reach `/A9F1C2D3`, the app should inform the user that it cannot verify freshness, gracefully retry in the background, and allow manual retry without disrupting work unless a mismatch was previously detected.

**Why this priority**: Maintains trust when the monitoring endpoint is temporarily unavailable while preventing unnecessary reload loops.

**Independent Test**: Force the endpoint call to fail, observe the banner/toast copy, and confirm that the user can retry the check and that the system retries automatically with exponential backoff.

**Acceptance Scenarios**:

1. **Given** the endpoint returns an error, **When** the user navigates, **Then** the UI shows a non-blocking warning that version freshness cannot be confirmed and continues to retry silently.
2. **Given** repeated failures, **When** the user clicks "Retry version check", **Then** the call is reissued immediately and the warning clears once a response arrives.

---

### Edge Cases

- Endpoint returns a payload without a version field; the system must treat it as a failure and reuse the cached version without crashing.
- Network is offline during navigation; the check should back off without blocking unless a mismatch was previously detected.
- First route load before any version is stored; the app must seed the cache from the first successful response.
- Rapid route changes fire multiple checks; duplicate inflight requests should be debounced to avoid excessive traffic.
- Version value includes build metadata (e.g., `2026.02.09+hash`); comparisons must rely on string equality rather than attempting semantic parsing to avoid false mismatches.

### Assumptions

- `/A9F1C2D3` is a GET endpoint that responds quickly (<1s) with a JSON payload containing at least a `version` string.
- Existing "version change" cleanup logic can be invoked programmatically without altering its internal behavior.
- The application router exposes a hook or listener so version checks can run after every successful route transition.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The client MUST call `/A9F1C2D3` on initial load and after every route change, passing any required identifiers (e.g., `x-client=saleslife`) so the backend can return the live version string.
- **FR-002**: The client MUST persist the currently running version locally (e.g., in memory plus long-term storage) so it can be compared with the server response even across full reloads.
- **FR-003**: When the live version differs from the cached version, the UI MUST present a blocking refresh prompt explaining why the refresh is required and what will happen next.
- **FR-004**: Upon user confirmation, the system MUST execute the already-existing cache/local data clearing routine before triggering a hard reload, ensuring no stale keys survive.
- **FR-005**: The system MUST gracefully handle transient errors from `/A9F1C2D3` via retries, visible warnings, and logging without breaking navigation.
- **FR-006**: The prompt MUST only reappear after the user is back on the outdated build (e.g., if they postpone refresh), preventing repeated alerts during a single mismatch session.
- **FR-007**: Telemetry MUST capture version mismatches, prompt displays, confirmations, dismissals, and cleanup outcomes so release managers can monitor adoption.

### Key Entities *(include if feature involves data)*

- **VersionSnapshot**: Represents the combination of `version`, `fetchedAt`, `source` (cached vs. live), and `routeContext`. Used to decide whether the UI is current and to seed comparisons on reload.
- **RefreshPromptState**: Captures prompt visibility, copy, CTA labels, and the status of pre-refresh cleanup (pending, running, completed) so the UI can enforce blocking behavior.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of route transitions trigger a version check within 1 second of navigation completion.
- **SC-002**: When a mismatch exists, 95% of users see the refresh prompt within 2 seconds of the triggering route change.
- **SC-003**: Cache-clearing routine completes successfully before reloads in 99% of mismatch cases (monitored via telemetry) with no residual stale keys detected post-refresh.
- **SC-004**: Support tickets related to "seeing outdated UI after deploy" drop by at least 75% within one month of launch, indicating users consistently move to the latest build.
