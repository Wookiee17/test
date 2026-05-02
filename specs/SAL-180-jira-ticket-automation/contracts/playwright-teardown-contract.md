# Contract: Playwright Global Teardown Interface

**Feature**: SAL-180 | **Date**: 2026-04-23

---

## Registration in `playwright.config.ts`

```ts
export default defineConfig({
  globalTeardown: './tests/e2e/globalTeardown.ts',
  reporter: [
    ['html', { outputFolder: 'tests/e2e/reports', open: 'never' }],
    ['list'],
    ['json', { outputFile: 'tests/e2e/reports/test-results.json' }],  // ADD THIS
  ],
  // ...existing config
});
```

---

## `globalTeardown` Function Signature

```ts
// tests/e2e/globalTeardown.ts
import type { FullConfig } from '@playwright/test';

export default async function globalTeardown(config: FullConfig): Promise<void> {
  // 1. Read tests/e2e/reports/test-results.json
  // 2. Extract PlaywrightFailure[] from failed specs
  // 3. Run Jira integration
  // 4. Print RunSummary to stdout
}
```

---

## Playwright JSON Reporter Output Contract

**File**: `tests/e2e/reports/test-results.json`

**Guaranteed fields for failed tests**:

| Path | Type | Guaranteed? |
|------|------|-------------|
| `suites[].title` | `string` | Yes |
| `suites[].specs[].title` | `string` | Yes — test name |
| `suites[].specs[].file` | `string` | Yes |
| `suites[].specs[].tests[].status` | `'passed' \| 'failed' \| 'skipped'` | Yes |
| `suites[].specs[].tests[].results[].status` | `string` | Yes |
| `suites[].specs[].tests[].results[].error.message` | `string` | Yes (when failed) |
| `suites[].specs[].tests[].results[].error.stack` | `string` | Yes (when failed) |
| `suites[].specs[].tests[].results[].duration` | `number` | Yes |
| `suites[].specs[].tests[].results[].startTime` | `string` | Yes |
| `suites[].specs[].tests[].results[].attachments` | `Attachment[]` | Yes (may be empty) |

---

## Output Contract: `jira-tickets.log`

Written to `tests/e2e/reports/jira-tickets.log` after each run.

**Format** (append-mode, one JSON line per entry):
```json
{ "runTimestamp": "2026-04-23T08:00:00.000Z", "testTitle": "...", "jiraKey": "SAL-182", "action": "created" | "commented" | "resolved" }
```

---

## Environment Variables Required at Teardown Time

| Variable | Required | Description |
|----------|----------|-------------|
| `JIRA_BASE_URL` | Yes | e.g., `https://yourorg.atlassian.net` |
| `JIRA_API_TOKEN` | Yes | Atlassian API token |
| `JIRA_EMAIL` | Yes | Atlassian account email |
| `JIRA_ENABLED` | No | Set to `"false"` to skip Jira integration (dry-run) |
