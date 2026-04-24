# Tasks: Automating Jira Ticket Creation on Playwright Failures

**Input**: Design documents from `specs/SAL-180-jira-ticket-automation/`
**Branch**: `feature/SAL-180-automating-jira-to-create-ticket`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to ([US1], [US2], [US3])
- Paths follow the existing project structure (`tests/e2e/`, repo root)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Bring Playwright config onto this branch and create the `tests/e2e/jira/` module skeleton

- [x] T001 Cherry-pick `playwright.config.ts` from branch `001-e2e-vivi-home` onto `feature/SAL-180-automating-jira-to-create-ticket` — run `git cherry-pick` for the relevant commit, resolve any conflicts
- [x] T002 Add `['json', { outputFile: 'tests/e2e/reports/test-results.json' }]` to the `reporter` array in `playwright.config.ts`
- [x] T003 Add `globalTeardown: './tests/e2e/globalTeardown.ts'` to `playwright.config.ts` (after T002)
- [x] T004 [P] Create directory `tests/e2e/jira/` (empty folder placeholder — all module files go here)
- [x] T005 [P] Add `JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL`, `JIRA_ENABLED` entries to `.env.local.example` (or `.env.example`) at repo root with placeholder values and comments
- [x] T006 [P] Add `tests/e2e/reports/jira-tickets.log` and `tests/e2e/reports/test-results.json` to `.gitignore`

**Checkpoint**: `playwright.config.ts` exists on this branch, `json` reporter is configured, `tests/e2e/jira/` directory created

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared types, Jira API client, and ticket logger — required by ALL user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Create `tests/e2e/jira/types.ts` — define and export all shared TypeScript interfaces: `PlaywrightFailure`, `ErrorSignature`, `JiraTicketPayload`, `JiraCreatedTicket`, `RunSummary`, `JiraConfig`, `Transition` (see data-model.md for field definitions)
- [x] T008 Create `tests/e2e/jira/jiraClient.ts` — implement `JiraClient` class with: constructor that validates `JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL` env vars (throws descriptive error if any missing); private `fetchWithRetry(url, options)` using exponential backoff (1s/2s/4s, max 3 retries) on HTTP 429 and 5xx; `createIssue(payload: JiraTicketPayload): Promise<JiraCreatedTicket>`; `searchIssues(jql: string): Promise<{ key: string; fields: { summary: string; status: { name: string } } }[]>`; `addComment(issueKey: string, message: string): Promise<void>`; `getTransitions(issueKey: string): Promise<Transition[]>`; `transitionIssue(issueKey: string, transitionId: string): Promise<void>` — uses native `fetch` only, Basic Auth header from env vars
- [x] T009 [P] Create `tests/e2e/jira/ticketLogger.ts` — implement `appendToLog(entry: { runTimestamp: string; testTitle: string; jiraKey: string; action: 'created' | 'commented' | 'resolved' }): void` that appends a JSON line to `tests/e2e/reports/jira-tickets.log` (creates file/dir if missing); implement `readLog(): { testTitle: string; jiraKey: string; action: string }[]` that parses all lines from the log file (returns `[]` if file missing)
- [x] T010 [P] Create `tests/e2e/jira/configLoader.ts` — implement `loadJiraConfig(): JiraConfig` that reads and parses `jira-config.yml` at repo root using `fs.readFileSync` + `js-yaml` (or a minimal manual YAML parse for only the needed fields: `project.key`, `status_mapping.*`); falls back gracefully if file missing by using defaults (`project.key: 'SAL'`, statuses: `'Done'/'In Progress'/'To Do'`)

**Checkpoint**: All foundational modules compile (`npx tsc --noEmit`). `JiraClient` constructor throws on missing env vars.

---

## Phase 3: User Story 1 — Auto-create Jira Bug Ticket on Test Failure (Priority: P1) 🎯 MVP

**Goal**: After a Playwright run with failures, one Jira Bug ticket is auto-created per distinct failing test (or a comment added if ticket already exists), and keys are written to `jira-tickets.log`

**Independent Test**: Run `JIRA_ENABLED=false npm run test:e2e` with one intentional failure — teardown fires, extractor parses JSON, dry-run skips Jira calls, summary prints to terminal. Then with real creds: verify ticket appears in SAL project.

- [x] T011 [US1] Create `tests/e2e/jira/errorExtractor.ts` — implement `extractFailures(resultsJsonPath: string): PlaywrightFailure[]` that reads and parses `test-results.json`; recursively walks `suites[].specs[].tests[]`; collects entries where `test.status === 'failed'`; maps to `PlaywrightFailure` shape (testTitle from `spec.title`, suitePath from parent suite titles, filePath from `spec.file`, errorMessage truncated to 255 chars, stackTrace from `result.error.stack`, duration, startTime, screenshotPath from attachments where `name === 'screenshot'`); returns `[]` if file missing or has no failures
- [x] T012 [US1] Create `tests/e2e/jira/duplicateDetector.ts` — implement `findExistingTicket(testTitle: string, client: JiraClient, projectKey: string): Promise<string | null>` that calls `client.searchIssues()` with JQL: `project = ${projectKey} AND labels = "automated-test" AND summary ~ "${testTitle.toLowerCase()}" AND status != Done ORDER BY created DESC`; returns `issueKey` string if found, `null` if no results
- [x] T013 [US1] Create `tests/e2e/globalTeardown.ts` — implement the default export `async function globalTeardown(config: FullConfig)`: (1) check `JIRA_ENABLED !== 'false'`, if false print `[JiraBot] Dry run — skipping Jira API calls` and return; (2) instantiate `JiraClient` (will throw if creds missing); (3) load `JiraConfig` via `configLoader`; (4) call `errorExtractor.extractFailures('tests/e2e/reports/test-results.json')`; (5) for each failure: call `duplicateDetector.findExistingTicket` → if found call `client.addComment` + log `commented`, if not found build `JiraTicketPayload` and call `client.createIssue` + log `created`; (6) collect `RunSummary`; (7) print summary table to stdout; (8) catch all errors gracefully — never let teardown crash the test run exit code
- [x] T014 [US1] Add `test:e2e:dry` script to `package.json`: `"test:e2e:dry": "JIRA_ENABLED=false playwright test --config=playwright.config.ts"` (mirrors existing `test:e2e` script)

**Checkpoint**: Running `npm run test:e2e:dry` with a failing test prints `[JiraBot] Dry run` and a summary. Running with real creds creates a SAL Bug ticket in Jira with correct summary, description, `automated-test` label.

---

## Phase 4: User Story 2 — Link Jira Tickets to Spec Kit Feature Epic (Priority: P2)

**Goal**: Auto-created bug tickets are linked to the relevant Jira Epic (derived from `jira-config.yml` or current branch feature context)

**Independent Test**: Create a ticket via `test:e2e` and verify in Jira that the ticket has an Epic Link field set to the feature Epic (or is a child of the Epic).

- [x] T015 [P] [US2] Update `tests/e2e/jira/configLoader.ts` — add `epicKey?: string` to `JiraConfig` type in `types.ts`; in `loadJiraConfig()` also read `defaults.task.custom_fields.epic_link` or a new top-level `epic_key` field from `jira-config.yml`; if not present, attempt to derive from current git branch name by extracting the SAL-NNN pattern (e.g., `feature/SAL-180-...` → search Jira for Epic with key `SAL-180`)
- [x] T016 [US2] Update `JiraTicketPayload` construction in `tests/e2e/globalTeardown.ts` — if `config.epicKey` is set, add `customfield_10014: config.epicKey` (Epic Link field from `jira-config.yml` `field_mappings.epic_link`) to the `fields` object in `JiraTicketPayload`; if `epicKey` is undefined, omit the field silently (no error)
- [x] T017 [P] [US2] Add `epic_key` field documentation to `jira-config.yml` — add a commented-out `epic_key: ""` entry under the `project:` section with instructions for the user to fill in their Epic key

**Checkpoint**: Created tickets have Epic Link populated in Jira when `epic_key` is set in `jira-config.yml`.

---

## Phase 5: User Story 3 — Sync Error Ticket Status When Fixed (Priority: P3)

**Goal**: When a previously failing test passes, its open Jira ticket is automatically transitioned to "Done"

**Independent Test**: Create a ticket for a failing test, fix the test so it passes, re-run `test:e2e` — verify the ticket moves to Done in Jira automatically.

- [x] T018 [US3] Create `tests/e2e/jira/statusSyncer.ts` — implement `resolvePassedTests(passedTitles: string[], client: JiraClient, config: JiraConfig): Promise<string[]>` that: (1) reads `ticketLogger.readLog()` to find `created` entries; (2) filters to entries whose `testTitle` appears in `passedTitles`; (3) for each match, calls `client.searchIssues()` to verify the ticket is still open (status != Done); (4) calls `client.getTransitions(issueKey)` once per run (cache result) to find the transition ID for `config.status_mapping.completed` (e.g., "Done"); (5) calls `client.transitionIssue(issueKey, transitionId)`; (6) logs `resolved` action to ticketLogger; (7) returns list of resolved keys
- [x] T019 [US3] Update `tests/e2e/globalTeardown.ts` — after processing failures, extract `passedTitles` from the Playwright JSON results (tests where `status === 'passed'`); call `statusSyncer.resolvePassedTests(passedTitles, client, jiraConfig)`; add resolved keys to `RunSummary.resolved`; include resolved count in printed summary

**Checkpoint**: After a fix, the corresponding Jira ticket appears as "Done" on the next passing run. `RunSummary` output shows `Resolved: 1`.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Robustness, documentation, final validation

- [x] T020 [P] Update `docs/team.md` (exists on `001-e2e-vivi-home`, cherry-pick or update) — add a "Jira Automation" section explaining: how tickets are auto-created, required env vars, how to disable with `JIRA_ENABLED=false`, where to find `jira-tickets.log`
- [x] T021 [P] Add `js-yaml` to devDependencies in `package.json` if not already present (`npm install --save-dev js-yaml @types/js-yaml`) — needed by `configLoader.ts` to parse `jira-config.yml`
- [x] T022 Update `specs/SAL-180-jira-ticket-automation/checklists/requirements.md` — mark all items complete and add implementation notes
- [x] T023 Run full end-to-end validation per `quickstart.md`: trigger a real test failure, verify Jira ticket created, fix the test, re-run, verify ticket resolved — document result in `tests/e2e/reports/jira-tickets.log`
- [x] T024 [P] Run `npx tsc --noEmit` and `npm run lint` — fix any type errors or lint warnings introduced by new files
- [x] T025 Commit all changes to `feature/SAL-180-automating-jira-to-create-ticket` with message: `[subir] SAL-180 automate jira ticket creation from playwright failures`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 — no other story dependencies
- **US2 (Phase 4)**: Depends on Phase 2 + US1 (T013 globalTeardown must exist to update it)
- **US3 (Phase 5)**: Depends on Phase 2 + US1 (T013 globalTeardown must exist to update it)
- **Polish (Phase 6)**: Depends on all desired stories complete

### User Story Dependencies

```
Phase 1: Setup
    │
Phase 2: Foundational (T007 types → T008 jiraClient → T009/T010 parallel)
    │
    ├── Phase 3: US1 (T011 extractor → T012 duplicateDetector → T013 teardown → T014 script)
    │       │
    │       ├── Phase 4: US2 (T015 configLoader update → T016 epic link → T017 docs)
    │       │
    │       └── Phase 5: US3 (T018 statusSyncer → T019 teardown update)
    │
Phase 6: Polish (T020–T025, mostly parallel)
```

### Within Each Phase

- **Phase 2**: T007 must complete first (types), then T008 (jiraClient), then T009+T010 can run in parallel
- **Phase 3**: T011+T012 can run in parallel (different files), then T013 (depends on both), then T014
- **Phase 4**: T015+T017 can run in parallel, then T016 (depends on T015)
- **Phase 5**: T018, then T019 (depends on T018 and T013 existing)

---

## Parallel Execution Examples

### Phase 2 — Foundational

```
# After T007 types.ts is done:
Parallel: T009 ticketLogger.ts  +  T010 configLoader.ts
Then: T008 jiraClient.ts (depends on types only, can start after T007)
```

### Phase 3 — User Story 1

```
# After Phase 2 complete:
Parallel: T011 errorExtractor.ts  +  T012 duplicateDetector.ts
Then: T013 globalTeardown.ts (depends on T011, T012, T008, T009)
Then: T014 package.json script
```

### Phase 6 — Polish

```
# All parallel:
T020 docs/team.md  +  T021 npm install js-yaml  +  T022 checklist  +  T024 tsc/lint
Then: T023 end-to-end validation
Then: T025 commit
```

---

## Implementation Strategy

### MVP (User Story 1 Only — Phases 1–3)

1. Complete Phase 1: Setup (cherry-pick playwright.config.ts, add json reporter)
2. Complete Phase 2: Foundational (types, jiraClient, ticketLogger, configLoader)
3. Complete Phase 3: User Story 1 (extractor, duplicateDetector, globalTeardown)
4. **VALIDATE**: Run `npm run test:e2e:dry` — confirm teardown fires and summary prints
5. **VALIDATE**: Run with real creds — confirm Jira Bug ticket created for each failure
6. **STOP and DEMO**: US1 delivers the full core value — zero-touch ticket creation

### Incremental Delivery

- **After Phase 3**: Tickets auto-created → core value delivered
- **After Phase 4**: Tickets linked to Epic → project traceability added
- **After Phase 5**: Tickets auto-closed on fix → full lifecycle automation

---

## Notes

- `[P]` tasks operate on different files with no shared dependencies — safe to run in parallel
- `[Story]` label maps each task to its user story for traceability
- T001 (cherry-pick) must be verified carefully — `playwright.config.ts` may conflict with current branch state
- `js-yaml` (T021) should be installed early in Phase 2 before T010 (`configLoader.ts`) is implemented
- Never commit `.env.local` — credentials stay out of git
- `globalTeardown` must NEVER throw uncaught — always wrap Jira calls in try/catch so test exit codes are not affected
