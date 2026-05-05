# Quickstart: SAL-180 Jira Ticket Automation

**Feature**: SAL-180 | **Date**: 2026-04-23

---

## Prerequisites

1. Playwright installed (`@playwright/test` in devDependencies)
2. `playwright.config.ts` at project root
3. Atlassian account with API token

---

## Setup

### 1. Add Jira credentials to `.env.local`

```bash
# .env.local (never commit this file)
JIRA_BASE_URL=https://yourorg.atlassian.net
JIRA_EMAIL=you@yourorg.com
JIRA_API_TOKEN=your_api_token_here
```

Generate an API token at: Atlassian Account Settings → Security → API tokens

### 2. Add `.env.local` to `.gitignore` (if not already)

```
.env.local
```

### 3. Configure `playwright.config.ts`

Add the JSON reporter and global teardown:

```ts
export default defineConfig({
  globalTeardown: './tests/e2e/globalTeardown.ts',
  reporter: [
    ['html', { outputFolder: 'tests/e2e/reports', open: 'never' }],
    ['list'],
    ['json', { outputFile: 'tests/e2e/reports/test-results.json' }],
  ],
  // ...rest of existing config
});
```

---

## Running the Tests

```bash
# Run E2E tests — Jira tickets auto-created on failures
npm run test:e2e

# Dry run (no Jira tickets created)
JIRA_ENABLED=false npm run test:e2e

# CI usage — set env vars as pipeline secrets, not in .env.local
JIRA_BASE_URL=... JIRA_EMAIL=... JIRA_API_TOKEN=... npm run test:e2e
```

---

## What Happens on Failure

1. Playwright runs tests
2. On completion, `globalTeardown` fires automatically
3. It reads `tests/e2e/reports/test-results.json`
4. For each failed test:
   - Searches Jira for an existing open bug with that test name
   - If found → adds a recurrence comment
   - If not found → creates a new Bug ticket
5. Prints a summary to terminal
6. Appends created keys to `tests/e2e/reports/jira-tickets.log`

---

## Checking Created Tickets

```bash
cat tests/e2e/reports/jira-tickets.log
```

Each line is a JSON entry:
```json
{ "runTimestamp": "...", "testTitle": "...", "jiraKey": "SAL-182", "action": "created" }
```

---

## Resolving Tickets After a Fix

Tickets are automatically transitioned to **Done** the next time the test passes — no manual action needed.

---

## Disabling for a Run

Set `JIRA_ENABLED=false` to skip all Jira API calls while still running the tests normally.
