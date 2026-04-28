# Research: Automating Jira Ticket Creation on Playwright Failures

**Feature**: SAL-180 | **Date**: 2026-04-23 | **Branch**: `feature/SAL-180-automating-jira-to-create-ticket`

---

## 1. Playwright Global Teardown — How Failures Are Exposed

**Decision**: Use Playwright's `globalTeardown` function (registered in `playwright.config.ts` via `globalTeardown` option) as the trigger point.

**Rationale**:
- `globalTeardown` receives the full `FullConfig` and, via the `@playwright/test` suite API, results are available in the `reporter` interface. However, the cleanest approach for accessing per-test failure data is to use a **custom reporter** or pair the teardown with the Playwright JSON reporter output file.
- Playwright's built-in JSON reporter writes `test-results.json` to the output directory. This file contains the complete result tree including all failed tests, error messages, and stack traces.
- Reading the JSON file in `globalTeardown` is the simplest, most reliable approach — no need for a custom reporter class.

**Playwright JSON Reporter Output** (`test-results.json` structure):
```json
{
  "suites": [{
    "title": "suite title",
    "specs": [{
      "title": "test title",
      "file": "path/to/test.ts",
      "tests": [{
        "status": "failed" | "passed" | "skipped",
        "results": [{
          "status": "failed",
          "error": {
            "message": "Error message",
            "stack": "stack trace..."
          },
          "duration": 1234,
          "startTime": "ISO date"
        }]
      }]
    }]
  }],
  "stats": { "passed": 0, "failed": 1, "skipped": 0 }
}
```

**Alternatives considered**:
- Custom Playwright reporter class: More powerful but more complex. Overkill for this use case.
- Post-run CLI script: Requires manual invocation. Rejected (user confirmed hook-based trigger).

---

## 2. Jira REST API v3 — Issue Creation

**Decision**: Use Jira REST API v3 with HTTP Basic Auth (email + API token).

**Key endpoint**: `POST {JIRA_BASE_URL}/rest/api/3/issue`

**Required fields**:
```json
{
  "fields": {
    "project": { "key": "SAL" },
    "summary": "Error message (truncated to 255 chars)",
    "description": {
      "type": "doc",
      "version": 1,
      "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "..." }] }]
    },
    "issuetype": { "name": "Bug" },
    "labels": ["automated-test", "playwright"]
  }
}
```

**Auth header**: `Authorization: Basic base64(email:apiToken)`

**Response** (201 Created): `{ "id": "10001", "key": "SAL-182", "self": "..." }`

---

## 3. Jira REST API — Duplicate Detection

**Decision**: Search by label + summary prefix using JQL before creating.

**Endpoint**: `GET {JIRA_BASE_URL}/rest/api/3/issue/search?jql=...`

**JQL query**:
```
project = SAL AND labels = "automated-test" AND summary ~ "TEST_NAME" AND status != Done ORDER BY created DESC
```

**Rationale**: Matching on test name (from spec title) is stable across runs. Full error messages vary (line numbers, timing). Using `~` (contains) operator on summary is sufficient.

**Alternatives considered**:
- Hash in custom field: Requires field discovery setup. Too complex for first iteration.
- Exact summary match: Too brittle — error messages can include variable data.

---

## 4. Jira REST API — Add Comment

**Endpoint**: `POST {JIRA_BASE_URL}/rest/api/3/issue/{issueKey}/comment`

**Body** (Atlassian Document Format):
```json
{
  "body": {
    "type": "doc", "version": 1,
    "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Recurrence detected..." }] }]
  }
}
```

---

## 5. Jira REST API — Status Transition

**Endpoint**: `POST {JIRA_BASE_URL}/rest/api/3/issue/{issueKey}/transitions`

**Flow**: First `GET /transitions` to discover transition IDs, then `POST` with the transition ID.

**Decision**: Cache transition IDs per run (one `GET /transitions` per project, not per ticket).

---

## 6. Retry / Rate Limiting Strategy

**Decision**: Exponential backoff — wait `2^attempt * 1000ms` (1s, 2s, 4s) for up to 3 attempts on HTTP 429 and 5xx responses.

**Implementation**: Simple async sleep loop in `jiraClient.ts`. No external retry library needed.

---

## 7. Existing Codebase Patterns

**Key finding**: `tests/e2e/helpers/bugReport.ts` already exists on branch `001-e2e-vivi-home`. It writes structured markdown bug reports. The SAL-180 implementation follows the same helper pattern but outputs to Jira instead of (or in addition to) markdown.

**Key finding**: `playwright.config.ts` exists on `001-e2e-vivi-home` and uses:
- `reporter: [['html', ...], ['list']]` — no JSON reporter yet
- No `globalTeardown` registered yet

**Action required**: Add `json` reporter to `playwright.config.ts` and register `globalTeardown`.

**Auth pattern**: Project uses `VITE_*` env vars for frontend. This integration uses server-side vars: `JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL` — consistent with clarification Q4.

---

## 8. Tech Stack Resolution

| Concern | Decision | Rationale |
|---------|----------|-----------|
| Language | TypeScript 5 | Matches project |
| HTTP client | Native `fetch` (Node 18+) | Project convention — no axios |
| Auth | HTTP Basic (email:token) | Jira API standard |
| Input format | Playwright JSON reporter (`test-results.json`) | Structured, reliable |
| Trigger | `globalTeardown` in `playwright.config.ts` | Zero manual steps |
| Credentials | Env vars (`JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL`) | Confirmed Q4 |
| Dedup key | Test spec title (stable across runs) | Confirmed Q1 research |
| Rate limit | Exponential backoff, 3 retries | Confirmed Q5 |
