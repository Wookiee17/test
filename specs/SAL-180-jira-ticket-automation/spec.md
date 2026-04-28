# Feature Specification: Automating Jira Ticket Creation on Automated Run Errors

**Feature Branch**: `feature/SAL-180-automating-jira-to-create-ticket`
**Created**: 2026-04-23
**Status**: Draft
**Jira Ticket**: SAL-180

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Auto-create Jira Bug Ticket on Test/Run Failure (Priority: P1)

A developer or CI pipeline runs an automated suite (e.g., Playwright E2E tests). When the suite finishes, a post-run hook (e.g., Playwright global teardown) automatically fires the Jira integration — no manual step required. Jira bug tickets are created for each failure without any copy-pasting.

**Why this priority**: This is the core value. Eliminates the manual step of translating automated failures into trackable Jira issues.

**Independent Test**: Can be fully tested by triggering a failing automated run and verifying that Jira bug tickets appear in the SAL project with the correct error details.

**Acceptance Scenarios**:

1. **Given** an automated run completes with one or more errors, **When** the Jira automation is triggered, **Then** one Jira ticket is created per distinct error/failure with the error message, stack trace (if available), and run context in the ticket description
2. **Given** a Jira ticket already exists for the same error (duplicate detection), **When** the automation runs again, **Then** no duplicate ticket is created — the existing ticket is updated or a comment is added instead
3. **Given** the automated run passes with zero errors, **When** the automation checks for tickets to create, **Then** no Jira tickets are created

---

### User Story 2 - Link Jira Tickets to Spec Kit Tasks (Priority: P2)

After error tickets are created in Jira, a developer wants to see those bug tickets linked back to the relevant Spec Kit task or phase so the work context is preserved.

**Why this priority**: Connects automated failures to the planned work — makes it easy to prioritize fixes within the existing project structure.

**Independent Test**: Can be fully tested by verifying that created bug tickets include a link (or parent relationship) to the relevant Epic or Story in Jira.

**Acceptance Scenarios**:

1. **Given** a bug ticket is auto-created from a run failure, **When** the user views it in Jira, **Then** the ticket is linked to the relevant Epic (derived from `jira-config.yml` project key and current feature context)
2. **Given** a `tasks.md` exists with Jira keys written back, **When** a failure occurs in a task's scope, **Then** the bug ticket references that task's Jira key

---

### User Story 3 - Sync Error Ticket Status When Fixed (Priority: P3)

After a developer fixes the failing test or error and the automated run passes, the corresponding Jira bug tickets are automatically closed or transitioned to Done.

**Why this priority**: Keeps Jira accurate without manual cleanup after fixes land.

**Independent Test**: Can be fully tested by re-running a previously failing suite after fixing the errors and verifying that the corresponding Jira tickets move to "Done".

**Acceptance Scenarios**:

1. **Given** a Jira bug ticket was auto-created for an error, **When** the automated run passes the same test/check without errors, **Then** the Jira ticket is transitioned to "Done"
2. **Given** some errors are fixed and some remain, **When** the run completes, **Then** only the resolved tickets are closed; open errors remain open

---

### Edge Cases

- What happens when the same error recurs across multiple runs? → Detect duplicates by error signature; add a comment to the existing ticket rather than creating a new one.
- What happens when `jira-config.yml` is missing or has an invalid project key? → Abort with a clear error message; do not silently fail.
- What happens when `JIRA_API_TOKEN`, `JIRA_BASE_URL`, or `JIRA_EMAIL` env vars are missing? → Abort immediately with a descriptive message listing the missing variables; never attempt an unauthenticated request.
- What happens when Jira API is unreachable (network error, auth failure)? → Log the failure, output the errors locally (to a file or terminal), and exit with a non-zero status code.
- What happens when an error message is extremely long (e.g., large stack trace)? → Truncate to Jira's field limit and append a note that the full trace is available in the run logs.
- What happens when multiple concurrent automated runs fire at the same time? → Each run operates independently; duplicate detection handles potential race conditions via Jira ticket search before creation.
- What happens when Jira returns HTTP 429 (rate limit)? → Retry up to 3 times with exponential backoff; after 3 failures report the affected tickets as unprocessed in the run summary without crashing the overall run.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST be invocable as a post-run hook/callback within Playwright (global teardown), parsing the Playwright JSON reporter output to extract: error type, error message, failing test/step name, and run timestamp
- **FR-002**: System MUST create one Jira bug ticket per distinct error, using the error message as the summary and full context (stack trace, test name, run ID) as the description
- **FR-003**: System MUST search Jira for existing open tickets with the same error signature before creating a new ticket (duplicate prevention)
- **FR-004**: System MUST add a comment to an existing open ticket when the same error recurs, rather than creating a duplicate
- **FR-005**: System MUST use `jira-config.yml` for project key, issue type mappings, field mappings, and status transitions
- **FR-006**: System MUST set issue type to "Bug" (or the configured type) for all auto-created error tickets
- **FR-007**: System MUST link created bug tickets to the relevant Epic in Jira when a feature context is available (e.g., current branch maps to an Epic key)
- **FR-008**: System MUST write created Jira ticket keys back to a local log file (e.g., `jira-created-tickets.log`) so developers can reference them
- **FR-009**: System MUST transition Jira bug tickets to "Done" when a previously failing error no longer appears in a new run's output
- **FR-010**: System MUST abort with a descriptive error message if `jira-config.yml` is missing or the Jira API is unreachable
- **FR-011**: System MUST output a summary after each run listing: tickets created, tickets updated (comment added), tickets resolved, and any failures
- **FR-012**: System MUST function identically on local developer machines and CI/CD pipelines, resolving Jira credentials and `jira-config.yml` from environment variables when running in CI
- **FR-013**: System MUST read Jira credentials exclusively from environment variables (`JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL`) — credentials MUST NOT be stored in `jira-config.yml` or any committed file
- **FR-014**: System MUST abort with a clear error if any required credential environment variable is missing or empty
- **FR-015**: System MUST retry Jira API calls that return HTTP 429 with exponential backoff (up to 3 attempts); after exhausting retries, log the failure and continue processing remaining tickets rather than halting the entire run

### Key Entities

- **Run Error**: A single failure/error from an automated run — maps to a Jira Bug ticket. Key attributes: error message, error type, test/step name, stack trace, run timestamp, run ID.
- **Error Signature**: A stable hash or key derived from the error type + test name used for duplicate detection across runs.
- **Jira Bug Ticket**: The Jira issue created for a run error. Key attributes: summary (error message), description (full context), issue type (Bug), status, linked Epic key.
- **Jira Config** (`jira-config.yml`): Project key, issue type, field mappings, status transitions — single source of truth for Jira integration behavior.
- **Run Log**: Playwright JSON reporter output (`results.json` or equivalent) — the sole input parsed to extract errors and their context.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of distinct errors from an automated run result in a Jira ticket (created or updated) within 90 seconds of run completion under normal conditions; rate-limited retries may extend this up to 3 minutes
- **SC-002**: Zero duplicate Jira tickets are created when the same error occurs across multiple runs
- **SC-003**: Developers spend zero minutes manually creating Jira tickets from automated run failures
- **SC-004**: 100% of resolved errors (no longer failing) result in their corresponding Jira tickets being transitioned to "Done" after the next passing run
- **SC-005**: The full cycle (run fails → Jira ticket created → fix applied → run passes → ticket closed) requires no manual Jira interaction

---

## Assumptions

- Jira credentials (`JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL`) are provided via environment variables — `.env` file locally (never committed), injected as pipeline secrets in CI
- `jira-config.yml` exists at the project root with a valid `project.key` (SAL)
- Automated runs produce Playwright JSON reporter output, which is the sole input format for error extraction
- The Jira project has a "Bug" issue type available
- Error deduplication is based on a combination of test/step name and error type (not the full stack trace, which may vary between runs)
- The automation is triggered as a post-run hook/callback embedded in the test runner (e.g., Playwright global teardown), not as a separate manual CLI step
- The integration must run on both local developer machines and CI/CD pipelines; credentials and config must be resolvable in both environments

## Clarifications

### Session 2026-04-23

- Q: How is the Jira automation triggered after an automated run completes? → A: Automatically triggered as a post-run hook/callback embedded in the test runner (e.g., Playwright global teardown)
- Q: Which automated run output format(s) must be parsed to extract errors? → A: Playwright JSON reporter output only
- Q: Where does this integration run? → A: Both local developer machine and CI/CD pipeline
- Q: How should Jira credentials be provided? → A: Environment variables (`JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL`) — `.env` locally, injected secrets in CI
- Q: How should Jira API rate limit responses (HTTP 429) be handled? → A: Retry with exponential backoff (up to 3 attempts), then fail gracefully with a report of unprocessed tickets
