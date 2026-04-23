# Data Model: SAL-180 Jira Ticket Automation

**Feature**: SAL-180 | **Date**: 2026-04-23

---

## Entities

### 1. `PlaywrightFailure`
Extracted from Playwright JSON reporter output. Represents a single failed test.

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `testTitle` | `string` | `spec.title` | Test name — used as dedup key |
| `suitePath` | `string[]` | Parent suite titles | Breadcrumb for context |
| `filePath` | `string` | `spec.file` | Source file of the test |
| `errorMessage` | `string` | `result.error.message` | Truncated to 255 chars for Jira summary |
| `stackTrace` | `string \| undefined` | `result.error.stack` | Full trace for Jira description |
| `duration` | `number` | `result.duration` | milliseconds |
| `startTime` | `string` | `result.startTime` | ISO 8601 timestamp |
| `screenshotPath` | `string \| undefined` | `result.attachments` | Path if screenshot captured |

**State transitions**: Read-only. Extracted once per run, never mutated.

---

### 2. `ErrorSignature`
Stable identifier for a failure, used for duplicate detection in Jira.

| Field | Type | Derivation |
|-------|------|-----------|
| `value` | `string` | `testTitle` (lowercased, trimmed) |

**Rule**: Two failures share an `ErrorSignature` if their `testTitle` values match (case-insensitive). Stack traces and error messages are excluded — they may vary between runs.

---

### 3. `JiraTicketPayload`
Request body sent to Jira `POST /rest/api/3/issue`.

| Field | Type | Value |
|-------|------|-------|
| `project.key` | `string` | From `jira-config.yml` (`SAL`) |
| `summary` | `string` | `errorMessage` truncated to 255 chars |
| `description` | `ADF Document` | Formatted: test path, error, stack trace, run timestamp |
| `issuetype.name` | `string` | `"Bug"` |
| `labels` | `string[]` | `["automated-test", "playwright"]` |
| `priority.name` | `string` | `"High"` (default for automated failures) |

---

### 4. `JiraCreatedTicket`
Response from Jira after successful ticket creation.

| Field | Type | Notes |
|-------|------|-------|
| `key` | `string` | e.g., `SAL-182` — written to log file |
| `id` | `string` | Internal Jira ID |
| `self` | `string` | Full Jira URL to the ticket |
| `testTitle` | `string` | Linked back from the originating `PlaywrightFailure` |

---

### 5. `RunSummary`
Output produced at the end of each integration run.

| Field | Type | Notes |
|-------|------|-------|
| `created` | `JiraCreatedTicket[]` | New tickets created this run |
| `commented` | `{ key: string; testTitle: string }[]` | Existing tickets that got a recurrence comment |
| `resolved` | `string[]` | Ticket keys transitioned to "Done" |
| `failed` | `{ testTitle: string; reason: string }[]` | Failures that could not be processed |
| `runTimestamp` | `string` | ISO 8601 |

---

### 6. `JiraConfig` (runtime shape of `jira-config.yml`)

| Field | Type | Notes |
|-------|------|-------|
| `project.key` | `string` | Jira project key |
| `mapping.task_artifact` | `string` | Issue type for tasks (used as fallback) |
| `status_mapping.completed` | `string` | Jira status name for "Done" |
| `status_mapping.in_progress` | `string` | Jira status name for "In Progress" |
| `status_mapping.pending` | `string` | Jira status name for "To Do" |

---

## State Transitions

```
[ Playwright test fails ]
        │
        ▼
[ Extract PlaywrightFailure ]
        │
        ▼
[ Compute ErrorSignature ]
        │
        ├──[ Duplicate found in Jira ]──► Add comment → COMMENTED
        │
        └──[ No duplicate ]──────────────► Create ticket → CREATED
                                                  │
                                              Write key to
                                              jira-tickets.log

[ Playwright test passes (was previously failing) ]
        │
        ▼
[ Find open Jira ticket by ErrorSignature ]
        │
        ├──[ Ticket found, status != Done ]──► Transition to Done → RESOLVED
        │
        └──[ Not found or already Done ]──────► Skip
```

---

## Validation Rules

- `errorMessage` MUST be truncated at 255 characters before use as Jira summary
- `JIRA_BASE_URL` MUST end without a trailing slash (normalised on load)
- `JIRA_API_TOKEN` and `JIRA_EMAIL` MUST be non-empty strings (validated at startup)
- `testTitle` used as `ErrorSignature.value` MUST be trimmed and lowercased before JQL comparison
