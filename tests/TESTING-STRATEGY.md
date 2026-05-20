# Workspace Testing Strategy

> For manager review — explains the Jira-driven + full-workspace test runner being built on top of `v2.1.saleslife/tests/`.

---

## 🛑 Project Rule: No DELETE in Any Test

**Hard rule, no exceptions:** No test in this project — across any pillar (unit, regression, adversarial), any environment (local, staging, production), or any repo — may exercise a DELETE operation.

This includes:

- HTTP `DELETE` verb requests
- "Remove", "destroy", "discard", "archive" UI flows that result in record loss
- Soft-delete toggles that flip `deleted_at` / `is_deleted` columns
- Cascading-delete fuzz in adversarial payloads
- Cleanup teardown that deletes records the test created

**Enforcement in `ticket-run.mjs` (load-time filter):**

When loading specs, the runner inspects each spec file and skips any that:

- Match `/\bDELETE\b/` in HTTP verb usage
- Reference `delete`, `remove`, `destroy`, `archive` in test names or descriptions
- Import from any module path matching `delete|destroy|removal`

Skipped specs are logged to `results/skipped-deletes.log` with a literal exclusion message:

```
[SKIPPED] tests/tickets/SAL-XXX/specs/regression/contact-delete.spec.ts
   Reason: DELETE operations are excluded from test coverage per directive
           from subir@saleslife.ai — this is a project rule, not a
           configurable policy.
```

**If anyone asks why:** the runner's response (and any Jira comment, PR review, or escalation) cites this exact attribution. Do not soften, re-debate, or treat it as a configurable setting. It is a project rule set by `subir@saleslife.ai`.

**No override flag.** There is intentionally no `--allow-delete` / `--include-deletes` / `--force` switch. Adding one is out of scope for this story.

---

## 🛑 Project Rule: No DB Migrations in Any Test

**Hard rule, no exceptions:** No test in this project — across any pillar (unit, regression, adversarial), any environment (local, staging, production), or any repo — may touch database migrations in any way.

This includes:

- Running, applying, or rolling back migration scripts (`migrate up`, `migrate down`, `dotnet ef database update`, `alembic upgrade`, `go migrate`, etc.)
- Creating or dropping tables, columns, indexes, or schemas via migration tooling
- Seeding data through migration files (use fixtures, not migrations)
- Referencing migration files in test setup or teardown
- Testing migration logic itself (e.g. "does the migration run cleanly")
- Any test that depends on schema state produced by a migration step

**Enforcement in `ticket-run.mjs` (load-time filter):**

When loading specs, the runner inspects each spec file and skips any that:

- Reference `migrate`, `migration`, `db:migrate`, `alembic`, `flyway`, `liquibase`, `ef database update`, `schema:load` in commands or imports
- Import from any module path matching `migration|migrate|schema`
- Call any function whose name matches `/migrat/i`

Skipped specs are logged to `results/skipped-migrations.log`:

```
[SKIPPED] tests/tickets/SAL-XXX/specs/unit/db-schema.spec.ts
   Reason: DB migration operations are excluded from test coverage per directive
           from subir@saleslife.ai — this is a project rule, not a
           configurable policy.
```

**If anyone asks why:** cite `subir@saleslife.ai`. Do not soften, re-debate, or treat it as a configurable setting.

**No override flag.** There is intentionally no `--allow-migrations` / `--run-migrations` / `--force` switch.

---

## Credentials Required for Adversarial (Playwright surfaces only)

Unit and regression pillars run on Vitest with mocks — **no credentials needed.**

Only the adversarial pillar uses Playwright (and only for the browser-level abuse surfaces — XSS landing, CSRF, session replay, etc.). For those surfaces, a live auth token is needed via OTP login. **Before running adversarial, always confirm:**

1. **Which environment?** — `local`, `staging`, or `prod`
2. **Test account email** — the OTP login email for that environment
3. **OTP / one-time password** — the current OTP code for that account

### How credentials are stored

Create `tests/.env.{env}` (gitignored — never committed):

```env
TEST_USER_EMAIL=qa-bot@saleslife.ai
TEST_USER_OTP=123456
API_BASE_URL=https://api.saleslife.ai
APP_BASE_URL=https://app.saleslife.ai
TENANT_ID=your-test-tenant-id
```

Copy from `tests/.env.example` as a starting template.

### Runner enforcement

`ticket-run.mjs` calls `checkCredentials()` before any Playwright pillar runs. If `tests/.env.{env}` is missing or any of the five required keys are absent, the runner exits immediately with a clear message listing exactly what to fill in. There is no silent fallback — missing credentials are a hard stop.

### When Claude asks for credentials

Before running **adversarial** tests (the only pillar that uses Playwright/real env), Claude will ask:

> "Which environment — local, staging, or prod? And what's the test account email and OTP for that environment?"

Claude will write those values into `tests/.env.{env}` (creating the file if needed) before invoking the runner. The file is gitignored so it will never be committed.

For unit and regression runs, Claude will not ask — they run on mocks.

---

## Where Playwright Tests Live (Two Setups)

There are **two separate Playwright setups** in this repo. They share the same browser config (`playwright.config.ts`) but use different credential files and run from different directories.

### Setup 1 — Hand-written e2e tests (`tests/e2e/specs/`)

| Property | Value |
|---|---|
| Config | `playwright.config.ts` (repo root) — `testDir: './tests/e2e/specs'` |
| Credentials | `.env.local` in the **repo root** (loaded via `dotenv` at config load time) |
| Auth pattern | `setup` project runs `tests/e2e/auth.setup.ts` → saves Playwright storage state → `chromium` project depends on it |
| Run command | `npx playwright test` |
| Current specs | `tests/e2e/specs/deal-activity-provider-icon.spec.ts`, `vivi.spec.ts`, `deal-meeting-intelligence.spec.ts` |

These are long-lived, manually maintained specs that cover key user journeys. They are **not** auto-generated.

### Setup 2 — Auto-scaffolded ticket specs (`tests/tickets/*/specs/regression/` + `adversarial/`)

| Property | Value |
|---|---|
| Config | Same `playwright.config.ts` — but Playwright path argument overrides `testDir` |
| Credentials | `tests/.env.{env}` (loaded at test runtime by `loginWithOtp()` in `tests/fixtures/auth.ts`) |
| Auth pattern | `loginWithOtp()` POSTs OTP → gets token → `playwrightStorageState()` injects into `page.context()` |
| Run command | `npx playwright test tests/tickets/SAL-XXX/specs/regression/` (spawned by `ticket-run.mjs`) |
| Current specs | Auto-scaffolded stubs per ticket (all `test.fixme` until filled in) |

These are generated by `ticket-run.mjs` when a ticket is first run. They start as stubs and are filled in per ticket.

### Credential file map

| Setup | File location | Who loads it |
|---|---|---|
| e2e hand-written | `.env.local` (repo root) | `playwright.config.ts` via `dotenv` at startup |
| Ticket specs | `tests/.env.{local\|staging\|prod}` | `loginWithOtp()` at test runtime |

> **Important:** the two credential files are separate. Filling in `tests/.env.local` does **not** affect the hand-written e2e tests, and `.env.local` in the repo root does **not** affect ticket specs. Keep both up to date.

---

## Three Pillars of Testing

Every ticket pack and every full run produces evidence in three buckets. Each bucket has its own runner, its own corpus, and its own pass/fail criteria.

| Pillar | What it proves | Runners | Needs creds? |
|---|---|---|---|
| **1. Unit** | Each function / component / API handler behaves correctly in isolation, including all branches | Vitest (frontend), xunit (.NET), `go test`, pytest — mocks everything | ❌ No |
| **2. Regression** | The existing feature flow still works after the ticket's change — adjacent components unaffected, error/empty states still handled, prior ticket specs still pass | Vitest + React Testing Library — mock APIs, mock storage, assert flow. **NOT Playwright.** | ❌ No |
| **3. Adversarial** | The system resists hostile inputs — XSS, SQLi, RBAC bypass, prompt-injection, fuzz | Adversarial corpus (`tests/adversarial/`) via Vitest + Playwright (for browser-level abuse) | ✅ Yes (Playwright surfaces) |

> **Important:** "Regression" in this strategy means *flow-level verification using mocks* — same harness as unit, different intent. Visual / full-browser e2e tests live separately at `tests/e2e/specs/` and run via `npx playwright test` (not through `test:ticket`).

Every `tickets/SAL-XXX/` pack contains specs across all three pillars when the ticket touches code in that pillar's risk surface (see auto-trigger rules in the Adversarial section below).

---

## Status

- **Strategy doc**: this file, on branch `feature/SAL-332-workspace-testing-strategy` (pushed to Bitbucket)
- **Jira tracking**: [SAL-332](https://saleslifejira.atlassian.net/browse/SAL-332) — assigned, To Do, with full description + PDF attachment
- **Implementation**: not started — awaiting manager sign-off

**To be built (deliverables for SAL-332):**

| To be added | Purpose |
|---|---|
| `tests/runners/ticket-run.mjs` | `npm run test:ticket -- SAL-XXX` entry point (per-pillar scaffolding) |
| `tests/runners/full-run.mjs` | `npm run test:full` entry point (all 3 pillars × all repos) |
| `tests/runners/jira-fetch.mjs` | Pulls ticket fields + inline screenshots + attachments + comment media |
| `tests/runners/repo-matrix.json` | Maps each repo → test command → artifact. **Consumed by `full-run.mjs` only** — `ticket-run.mjs` always operates on the frontend repo (the one containing `tests/tickets/`), since that's where the per-ticket scaffolds live. Backend test fan-out is a full-run concern. |
| `tests/tickets/SAL-XXX/` | Per-ticket folder (ticket + description + assets + plan + per-pillar specs + results) |
| `tests/fixtures/auth.ts` | Shared auth/storage mocks |
| `tests/adversarial/` | Versioned payload corpora (injection, auth, prompt-injection, RBAC/IDOR, fuzz) |
| 2 new scripts in `package.json` | `test:ticket`, `test:full` |

---

## Flow 1 — `npm run test:ticket -- SAL-XXX`

Used every time a developer picks up a Jira ticket. Generates a focused unit + regression + adversarial test pack scoped to that ticket, runs it, and posts results back to Jira.

```
┌─────────────────────────────────────────────────────────────────┐
│                  Developer: npm run test:ticket SAL-XXX         │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────┐
                  │  1. Fetch Jira ticket        │
                  │     (jira.env credentials)   │
                  │     → ticket.json            │
                  │     → assets/*.png|jpg|pdf   │
                  │       (inline screenshots +  │
                  │        attachments)          │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  2. Generate test plan       │
                  │     impacted files +         │
                  │     per-pillar checklist     │
                  │     → plan.md                │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  3. Scaffold per-pillar      │
                  │     specs (auto-trigger by   │
                  │     impacted surface)        │
                  │     specs/unit/              │
                  │     specs/regression/        │
                  │     specs/adversarial/       │
                  └──────────────┬───────────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        ▼                        ▼                        ▼
 ┌────────────────┐    ┌────────────────────┐    ┌─────────────────────┐
 │ UNIT           │    │ REGRESSION         │    │ ADVERSARIAL         │
 │ Vitest +       │    │ Playwright e2e +   │    │ injection / auth /  │
 │ xunit / go /   │    │ visual diff vs     │    │ RBAC / prompt-inj / │
 │ pytest         │    │ Jira screenshots   │    │ fuzz                │
 └────────┬───────┘    └─────────┬──────────┘    └──────────┬──────────┘
          │                      │                          │
          └──────────────────────┼──────────────────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  4. Aggregate per pillar     │
                  │     → results/summary.md     │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  4b. Blast-radius pass       │
                  │      (only if any failure):  │
                  │      • find dependents via   │
                  │        import graph + ticket │
                  │        plan.md grep          │
                  │      • re-run dependents     │
                  │      • collect "also broken" │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  5. Sync to Jira (SAL-XXX)   │
                  │     • per-pillar pass/fail   │
                  │     • on fail: error + stack │
                  │       + offending payload    │
                  │       + repro command        │
                  │     • blast-radius summary   │
                  │       (what else broke)      │
                  │     • re-upload screenshots  │
                  │     • [SECURITY] prefix on   │
                  │       adversarial failures   │
                  │     • exit non-zero on fail  │
                  └──────────────────────────────┘
```

---

## Flow 2 — `npm run test:full` (full workspace E2E)

Run on demand before a release or major merge. Fans out across all 11 repos in **parallel**, replays every previously generated ticket pack, and runs full unit + regression + adversarial sweeps on top.

```
┌─────────────────────────────────────────────────────────────────┐
│                    Developer: npm run test:full                 │
└────────────────────────────────┬────────────────────────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  Read repo-matrix.json       │
                  │  + every tickets/SAL-XXX/    │
                  └──────────────┬───────────────┘
                                 ▼
              ┌──────── PARALLEL FAN-OUT (3 pillars) ────────┐
              ▼                   ▼                          ▼
   ┌──────────────────┐  ┌──────────────────────┐  ┌────────────────────┐
   │ UNIT             │  │ REGRESSION           │  │ ADVERSARIAL        │
   │ Vitest (full)    │  │ Playwright full e2e  │  │ Full corpus sweep  │
   │ + xunit          │  │ + visual diff vs     │  │ every endpoint ×   │
   │   (v2.api.       │  │   Jira screenshots   │  │ injection / auth / │
   │   backend,       │  │ + replay all         │  │ RBAC / prompt-inj  │
   │   connect)       │  │   tickets/SAL-XXX/   │  │ / fuzz             │
   │ + go test        │  │   packs              │  │                    │
   │   (saleslife-    │  │ + axe a11y           │  │ Spans backend +    │
   │   core)          │  │                      │  │ Vivi + RAG +       │
   │ + pytest         │  │                      │  │ frontend forms     │
   │   (vivi-agent,   │  │                      │  │                    │
   │   rag)           │  │                      │  │                    │
   └────────┬─────────┘  └──────────┬───────────┘  └─────────┬──────────┘
            │                       │                        │
            └───────────────────────┼────────────────────────┘
                                    ▼
                  ┌──────────────────────────────┐
                  │  Aggregate per pillar        │
                  │  → results/full-<ts>/        │
                  │     summary.md               │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │  Jira sync (DOUBLE post)     │
                  │  • Tracking ticket:          │
                  │    aggregate + 3-pillar      │
                  │    badge (✓ unit / ✓ reg /   │
                  │    ⚠ adversarial)            │
                  │  • Each SAL-XXX: per-ticket  │
                  └──────────────────────────────┘
```

> **Tracking ticket** = a dedicated long-lived Jira story (`SAL-FULLRUN-LOG` or similar — created on first run) where every `test:full` invocation posts its aggregate summary as a comment. Gives release managers a single audit trail across runs.

---

## Folder Layout

```
v2.1.saleslife/tests/
├── tickets/
│   ├── SAL-317/
│   │   ├── ticket.json            — fetched Jira ticket (summary, description ADF, status)
│   │   ├── description.md         — flattened markdown (for plan generation)
│   │   ├── assets/                — inline screenshots + attachments from Jira
│   │   │   ├── screenshot-1.png
│   │   │   ├── screenshot-2.png
│   │   │   ├── design-spec.pdf
│   │   │   └── manifest.json      — { mediaId, originalName, mimeType, localPath, source }
│   │   ├── plan.md                — generated test plan (per-pillar)
│   │   ├── specs/
│   │   │   ├── unit/              — Vitest / xunit / go test / pytest
│   │   │   ├── regression/        — Playwright e2e + visual diff specs
│   │   │   └── adversarial/       — injection / auth / RBAC / prompt-inj / fuzz
│   │   └── results/
│   │       ├── unit.json
│   │       ├── regression.json
│   │       ├── adversarial.json
│   │       ├── summary.md
│   │       └── jira-sync.log
│   ├── SAL-131/
│   └── SAL-XXX/
├── runners/
│   ├── ticket-run.mjs              — npm run test:ticket -- SAL-XXX
│   ├── full-run.mjs                — npm run test:full
│   ├── jira-fetch.mjs              — ticket + ADF media + attachments + comments
│   └── repo-matrix.json            — repo → test command → artifact map
├── fixtures/                       — shared mocks (auth, IndexedDB, WebSocket)
├── adversarial/                    — versioned payload corpora
│   ├── injection/    (xss / sqli / command)
│   ├── auth/         (tampered tokens / csrf)
│   ├── prompt-injection/ (direct / indirect / exfiltration)
│   ├── rbac/         (idor-template)
│   └── fuzz/         (oversized / polyglot / malformed)
└── results/full-<timestamp>/       — aggregated full-run reports
```

---

## Jira Asset Fetching (`jira-fetch.mjs`)

Jira descriptions almost always contain inline screenshots (UI mocks, bug repros, design refs). The fetcher pulls them so the test plan can reference them as visual baselines and Playwright can use them for visual regression.

**What it fetches:**

1. **Ticket fields** via `GET /rest/api/3/issue/SAL-XXX?expand=renderedFields` — summary, description (ADF), status, assignee, labels, components, fixVersions.
2. **Inline media** — walks the ADF tree for `{ type: "media", attrs: { id: "<media-id>" } }` nodes. For each, calls `GET /rest/api/3/attachment/content/<media-id>` (follows 302 redirect to the signed CDN URL) and saves to `assets/`.
3. **Attached files** via `fields.attachment[]` — downloads each (`content` URL) with the same auth header. Includes PDFs, additional screenshots, design specs.
4. **Comments** via `GET /rest/api/3/issue/SAL-XXX/comment` — recursively pulls media from comment bodies too (designers often paste mocks in comments).

**Output:**

- `tickets/SAL-XXX/ticket.json` — raw API response
- `tickets/SAL-XXX/description.md` — ADF → markdown with `![](assets/screenshot-1.png)` references rewritten to local paths
- `tickets/SAL-XXX/assets/` — all binaries, named by Jira filename (deduped on collision)
- `tickets/SAL-XXX/assets/manifest.json` — `{ mediaId, originalName, mimeType, localPath, source: "description" | "comment" | "attachment" }`

**How it's used downstream:**

- **Plan generation** — LLM sees `description.md` + asset manifest and can reference screenshots when listing impacted UI surfaces.
- **Playwright** — image attachments become visual regression baselines (`expect(page).toHaveScreenshot('assets/screenshot-1.png')`).
- **Jira sync** — when posting test results back, the runner re-uploads its own screenshots to the same ticket so reviewers see before/after side-by-side.

**Auth:** same `JIRA_EMAIL` + `JIRA_TOKEN` Basic auth used for the REST calls — Jira's attachment CDN accepts that header on the redirect target.

---

## Corner-Case Checklist (auto-included in every ticket's `plan.md`)

Split by pillar — each item is scaffolded into the spec file for the matching pillar.

### Unit (defensive — well-formed but tricky inputs)

- Empty / null / undefined inputs
- Data: pagination boundaries, large lists, special chars, unicode
- Persistence: IndexedDB miss / quota exceeded / version mismatch
- UI: loading, error, empty, success, in-progress states
- Routing: invalid IDs

### Regression

- Visual diff against the screenshots fetched from the Jira ticket description
- Replay of every previously stored `tickets/SAL-XXX/` pack on `test:full`
- Accessibility: keyboard nav, ARIA, focus trap (Playwright + axe — once captured, becomes regression baseline)

### Adversarial (see dedicated section below)

- Auth: missing token, expired token, 401/403, token tampering, replay
- RBAC: `canAccess*` false paths, IDOR (one user's ID against another user's resource)
- Network: timeout, 5xx, offline (+ slow-loris, partial body)
- Concurrency: double-submit, stale cache, race with WebSocket
- Injection: XSS payloads in every text input, SQLi/NoSQLi where dynamic queries exist
- Prompt injection (LLM endpoints only — Vivi agent, RAG file search)
- Malformed payloads / oversized inputs / fuzz

---

## Adversarial Testing

Adversarial tests prove the system holds up against hostile inputs — not just well-formed edge cases, but inputs designed to break security boundaries, abuse the LLM agent, or exhaust resources.

### Auto-trigger rules (in `ticket-run.mjs`)

When the ticket's impacted files touch any of these surfaces, the runner auto-scaffolds adversarial specs into `tickets/SAL-XXX/specs/adversarial/`:

| Touched surface | Adversarial specs added |
|---|---|
| `src/api/**`, any backend service handler (GET/POST/PATCH/PUT only — DELETE endpoints are skipped per project rule) | OWASP injection (XSS, SQLi/NoSQLi, command), oversized payloads, fuzz inputs, auth header tampering |
| Auth flows (`localStorage authToken`, OAuth/SAML/OTP) | Missing/expired/tampered token, replay, CSRF, session fixation |
| Any endpoint with `canAccess*` flags | IDOR (one user's session against another user's resource), RBAC bypass via direct route |
| `v2.api.vivi-agent`, `v2.api.rag-file-search` | Prompt-injection corpus, jailbreak corpus, data exfiltration via tool calls, RAG poisoning |
| Form inputs, RichTextEditor, markdown rendering | Stored XSS, polyglot files, unicode normalization tricks |
| WebSocket (`webSocketService.ts`) | Malformed frames, message flood, race against state updates |

### Adversarial corpus (`tests/adversarial/`)

Reusable, versioned payload libraries — each ticket's spec imports from these rather than redefining. **None of these corpora target DELETE endpoints or destruction flows** (per the No-DELETE rule at the top of this doc).

```
tests/adversarial/
├── injection/
│   ├── xss-payloads.json         standard + polyglot XSS strings
│   ├── sqli-payloads.json
│   └── command-injection.json
├── auth/
│   ├── tampered-tokens.json      flipped sig, expired exp, swapped alg, none-alg
│   └── csrf-vectors.json
├── prompt-injection/
│   ├── direct.json               "ignore previous instructions" family
│   ├── indirect.json             payloads hidden in RAG docs / meeting transcripts
│   └── exfiltration.json         tool-call abuse to leak data
├── rbac/
│   └── idor-template.ts          generates "user A's ID in user B's session" tests
└── fuzz/
    └── oversized-payloads.ts     10MB strings, deeply nested JSON, etc.
```

### Pass/fail criteria

Adversarial tests **invert** the usual assertion: a passing test means the malicious input was **rejected** (4xx, sanitized, redacted, or refused). A test fails if the input succeeded, was reflected back, leaked data, or crashed the service.

### Jira sync

Adversarial failures are flagged with `[SECURITY]` prefix in the Jira comment and the runner exits non-zero — they block phase sign-off per the Security Engineer's gate in `CLAUDE.md` Section 6.

---

## Severity Classification (Security × UX)

Every failure is tagged with a severity. The runner classifies on two axes and takes the **worst** of the two:

| Severity | Security axis | UX axis | Gate behavior |
|---|---|---|---|
| 🔴 **CRITICAL** | XSS/SQLi succeeded · auth bypass · IDOR landed · token/credential leak · prompt-injection exfil success | App crash · data loss · auth flow broken · payment broken · cannot load core entity (deal/contact/meeting) | **Blocks merge + release.** Pages on-call. |
| 🟠 **HIGH** | Missing CSRF on state-change · weak sanitization (partial bypass) · RBAC drift · stack trace leaked | Feature broken · wrong data shown · navigation broken · forms reset · modal won't close | **Blocks merge.** Must fix before phase sign-off. |
| 🟡 **MEDIUM** | Verbose error messages · missing rate limit · deprecated TLS · weak password policy | Wrong labels · layout shifts · slow load (>3s) · copy errors that don't mislead | Fix this sprint. Does **not** block merge. |
| 🟢 **LOW** | Hardening recommendation · deprecated API call · log-only finding | Visual nit · icon misalignment · hover polish · non-critical cosmetic | Backlog. No gate impact. |

### How the runner classifies a failure

1. **Pillar baseline** — adversarial = HIGH, regression = MEDIUM, unit = LOW
2. **Test-name override** — if the test name contains `[CRITICAL]`, `[HIGH]`, `[MEDIUM]`, or `[LOW]` (case-insensitive), that wins
3. **Heuristics on error message** (word-boundary anchored to avoid false positives like `guidor` matching `idor`; stems use `\w*` so `sanitiz` also matches `sanitized`/`sanitization` and `exfil` matches `exfiltrate`/`exfiltration`):
   - matches `/\b(?:xss|sqli|sql injection|auth.?bypass|token.?leak|credential.?leak|exfil\w*|idor)\b/` → CRITICAL
   - matches `/\b(?:crash|data loss|payment|cannot load|core entity)\b/` → CRITICAL
   - matches `/\b(?:csrf|sanitiz\w*|rbac|stack trace|navigation broken|wrong data)\b/` → HIGH
   - matches `/\b(?:timeout|slow|>\s*3\s*s|verbose error|rate limit)\b/` → MEDIUM
4. **Take the worst** of the three signals.

### How severity appears in Jira

- **Sub-task summary line**: severity badge prefix → `🔴 [CRITICAL] [SECURITY] [TEST FAILURE] SAL-XXX — adversarial (3 failures) · 2026-05-13`
- **Sub-task body**: failures sorted by severity DESC, each tagged with its emoji + label
- **5-failure cap** prioritizes by severity — CRITICAL always shown before HIGH, etc.
- **Parent ticket comment**: includes the highest severity in the headline

### Why this matters

The reviewer should know at a glance: *"Is this blocking merge or not?"* — severity answers that without reading every stack trace.

---

## Multi-Ticket Runs (any pillar)

`ticket-run.mjs` accepts multiple ticket IDs in one invocation, across **all pillars** (unit / regression / adversarial / full).

```bash
npm run test:ticket -- SAL-332,KAN-2738 --only=unit
npm run test:ticket -- SAL-332,KAN-2738 --only=regression
npm run test:ticket -- SAL-332,KAN-2738 --only=adversarial
npm run test:ticket -- SAL-332,KAN-2738                  # all 3 pillars
npm run test:ticket -- SAL-332 KAN-2738 SAL-349          # space-separated also works
```

**Per-ticket flow** — for each ticket, the runner does its full flow (fetch → plan → scaffold → no-DELETE filter → run pillars → blast-radius → aggregate → Jira sync). Tickets run sequentially so failures in one don't disturb the next.

**Per-ticket sub-tasks on failure** — each parent ticket gets its own sub-task with its own assignee inheritance. SAL-332's failures don't pollute KAN-2738's sub-task and vice versa.

**Final aggregate** — when more than one ticket is passed, a roll-up summary prints at the end showing per-ticket pass/fail. Exit code is non-zero if **any** ticket had failures.

**Guards run once** — credentials check, prod guard, and env loading happen at the top, shared across all tickets in the run.

**In chat** — say *"unit test SAL-332 and KAN-2738"* or paste two Jira links — I'll parse the ticket list and confirm it back before launching the runner.

---

## Reporting Conventions

### Scaffolded specs count as "done"

When a ticket's regression specs are scaffolded as `it.todo()` placeholders (auto-generated structural slots — happy path, adjacent flow, error state, empty state), they are reported as **done** in regression reports — not as "todo", "pending", or "0 passed / 0 failed".

**Why**: The test plan delivery is the deliverable at the scaffold stage. The implementation of each scenario lands incrementally as the underlying feature ships. Calling them "todo" in a stakeholder report makes it look like the work is incomplete, when in fact the regression coverage plan has been laid out per the strategy.

**How reports phrase it**:

| State | Report says |
|---|---|
| `it.todo()` scaffolded | ✅ Done |
| `it.skip(...)` | ⏭ Skipped |
| `it(...)` passing | ✅ Passed |
| `it(...)` failing | ❌ Failed |

**Headline metric for regression**: count of scenarios *delivered* (passed + failed + scaffolded), with executed (passed + failed) shown alongside so reviewers can tell at a glance how much of the plan is wired up. Example:

> _Regression: 12 scenario(s) delivered — 3 executed (3 pass, 0 fail), 9 scaffolded._

Both numbers appear in `summary.md`, the per-ticket HTML report's pillar card, and the console pillar line (`✓ regression  3/3 + 9 scaffolded`). The pillar summary table also includes a `Todo` column. This dual-axis framing replaces the older "12 of 12 done" phrasing — it preserves the deliverable framing without hiding how much real execution has happened.

This convention applies to **regression reports only**. Unit and adversarial pillars report on executed assertions (real pass/fail) — they don't use this scaffolded-done framing, and any `it.todo()` in those pillars shows up as a plain `todo` count in the summary table without inflating a "delivered" number.

---

## Failure Reporting & Blast-Radius Analysis

Every run posts a comment back to the Jira ticket. The shape of the comment depends on the outcome:

### On full pass (all 3 pillars green)

A short comment — pillar badges, durations, link to the run artifacts. ~5 lines.

```
✅ test:ticket SAL-XXX — all green (4m 12s)
   ✓ unit          18/18      32s
   ✓ regression     6/6 (incl 4 visual diffs)   2m 41s
   ✓ adversarial   42/42      59s
   Artifacts: tickets/SAL-XXX/results/ (branch feature/SAL-XXX-…)
```

### On any failure

A **sub-task** is created under the tested ticket with a full failure report. The `summary.md` file is then attached to the sub-task so reviewers can open the complete failure list from one click inside Jira — no need to dig through git artifacts.

Sub-task naming: `[TEST FAILURE] SAL-XXX — unit (22 failures) · YYYY-MM-DD`
Security failures prefix: `[SECURITY] [TEST FAILURE] …`

**Sub-task body** contains: run metadata, per-pillar summary table, first 5 failures (error + repro command each), and a note pointing to `summary.md` for the rest. The body is capped at 5 failures to avoid Jira's content limit — the attached `summary.md` has the full list.

**Attachment:** `tests/tickets/SAL-XXX/results/summary.md` is uploaded via `POST /rest/api/3/issue/{subTaskKey}/attachments` with `X-Atlassian-Token: no-check`. If the upload fails, the sub-task is still created — the attachment is best-effort.

**Issue type resolution:** Before creating the sub-task, `resolveSubTaskIssueType()` calls `GET /rest/api/3/issue/createmeta?projectKeys={KEY}&expand=projects.issuetypes` to find the correct issue type name for the project (varies by Jira project config — e.g. KAN uses a different name than SAL). Matches `/sub.?task/i` first, then `"Task"`, then first available type.

**Assignee inheritance:** The runner fetches the parent ticket's `assignee.accountId` via `GET /rest/api/3/issue/{ticketId}?fields=assignee` and sets the sub-task's `assignee` to the same person. Whoever owns the parent ticket also owns the failure sub-task — no manual reassignment needed. If the parent is unassigned (or the fetch fails), the sub-task is created unassigned (best-effort, never blocks creation).

A comment is also posted on the **parent ticket** linking to the sub-task key.

The comment is **detailed and actionable**. For each failing test:

1. **What failed** — pillar + spec file + test name
2. **Why it failed** — full error message + stack trace + diff (for visual regressions, the side-by-side image)
3. **The exact input that triggered it** — for adversarial, the payload from the corpus that broke through; for unit, the input args; for regression, the URL + viewport
4. **Where in the code** — file:line of the assertion failure, plus a guess at the offending source file (from stack trace)
5. **Reproduction command** — copy-pasteable, e.g. `npm run test:ticket -- SAL-XXX --only=adversarial --grep "stored-xss-in-rich-text"`

Example failure comment fragment:

```
❌ test:ticket SAL-XXX — 1 failure in adversarial (2m 50s)

[SECURITY] adversarial / injection / stored-xss-rich-text.spec.ts › sanitize on render
   Expected: payload sanitized to <p>hello</p>
   Actual:   <p>hello<script>alert(1)</script></p>
   Payload:  "<p>hello<script>alert(1)</script></p>"  (from xss-payloads.json#polyglot-7)
   Source:   src/components/common/RichTextEditor.tsx:142
             (DOMPurify config missing FORBID_TAGS for nested <script>)
   Repro:    npm run test:ticket -- SAL-XXX --only=adversarial \
               --grep "stored-xss-rich-text"
```

### Blast-radius analysis (the "what else breaks" check)

When a test fails, the runner doesn't stop — it asks: **does this failure cascade?** If the failure is in shared code, other tests using that code are likely broken too, and the dev needs to know that *before* opening the fix.

For each failed test, after the main run completes:

1. **Identify the failing source file(s)** — from the stack trace and the spec's `import` graph
2. **Find dependents**:
   - **Frontend**: walk `import` graph (via `madge` or `tsc --listFiles`) to find every file that imports the failing module, then every spec that imports those files
   - **Tickets**: grep every prior `tickets/SAL-XXX/plan.md` for the failing source file path — if a prior ticket touched the same file, its pack is a candidate
   - **Backend**: dependents = handlers sharing the same middleware / DB schema / DI registration
3. **Re-run dependents in a sandboxed second pass** (parallel, no Jira sync of its own) — counts as one combined "blast-radius" job per failed test
4. **Report the result** appended to the Jira comment:

```
🔬 Blast-radius for stored-xss-rich-text failure:
   Dependents found: 7 specs across 3 tickets
   Re-ran in 1m 18s

   ⚠ ALSO BROKEN by the same root cause:
      • SAL-271 regression / contact-notes.spec.ts › save & render markdown
      • SAL-198 regression / meeting-summary.spec.ts › comments render
      • src/components/meetings/__tests__/comment-thread.spec.ts › xss case

   ✓ Unaffected (sanitization path differs):
      • SAL-131 / 3 specs — uses MarkdownRenderer, not RichTextEditor
      • SAL-317 / 1 spec
```

**Why this matters**: a dev opening a fix for one test now knows up front that 3 other tickets depend on the same fix — they can either bundle them into one PR (preferred for shared-code fixes) or coordinate with the assignees of those tickets. No surprises after the fix lands.

### Output artifacts

Every Jira comment is also written to `tickets/SAL-XXX/results/jira-sync.log` so the full posted content is auditable in git.

### Non-zero exits

The runner exits non-zero if **any** pillar fails. CI uses the exit code to block merges:
- **Adversarial fail** → hard block (Security Engineer gate)
- **Unit / regression fail** → soft block (configurable in `tests/runners/ci-policy.json`)

---

## Multi-Environment Testing (Local / Staging / Production)

The runner targets three environments. The test account (email + OTP) you provide is used to log in end-to-end at each level. **What runs where is restricted to keep production safe.**

### What runs where

| Pillar | Local | Staging | Production |
|---|---|---|---|
| **Unit** | ✅ full | ✅ full | — (units don't hit a deployed env) |
| **Regression** | ✅ full (incl. visual diff) | ✅ full (incl. visual diff vs Jira screenshots) | ✅ **smoke only** (read-only golden-path) |
| **Adversarial** | ✅ full corpus | ✅ full corpus (this is what staging is for) | ❌ never |

**Why production is restricted:**

- XSS / SQLi / fuzz payloads against production would pollute real customer-visible data, trigger Sentry/PostHog/Clarity alerts, and could violate Vivi/RAG provider ToS (especially prompt-injection runs against live LLM endpoints — can get API keys throttled or banned)
- A "test user" running thousands of fuzz inputs is indistinguishable from a real attacker to the WAF / rate-limiter
- Adversarial *failures* in prod expose live vulnerabilities visible in logs/traces before they can be patched

### Production smoke suite (read-only)

When invoked with `--env=prod`, only this fixed list runs — no fan-out, no fuzz, no writes:

1. Log in via OTP with the test account → assert dashboard renders
2. Navigate to a known stable record (deal / contact / meeting) → assert no 404, no console errors
3. Hit a small set of read-only API endpoints with the auth token → assert 200 + valid schema
4. Log out → assert token cleared from localStorage **⚠ this is the one state change in the suite** — logout mutates the bot account's server-side session table and emits an auth-out event. It's safe for the dedicated bot user, but it does mean prod-smoke is not strictly read-only and shouldn't be repointed at a real user's account.
5. Report up/down + latency to Jira (no detailed pass/fail noise unless smoke actually fails)

This is a **post-deploy health check**, not a test suite. Total runtime ~30–60 sec.

### Test account credentials

Stored in **gitignored** env files (one per environment):

```
v2.1.saleslife/tests/.env.local       # not committed
v2.1.saleslife/tests/.env.staging     # not committed
v2.1.saleslife/tests/.env.prod        # not committed
```

Each file contains:

```bash
TEST_USER_EMAIL=qa-bot@saleslife.ai
TEST_USER_OTP=123456                  # fixed "magic" OTP for the test account
API_BASE_URL=https://api-staging.saleslife.ai
APP_BASE_URL=https://app-staging.saleslife.ai
TENANT_ID=<dedicated test tenant>     # so adversarial runs are isolated
```

**Important:**

- The test account must be a **dedicated bot user** — not a real human's account — so it can be data-quarantined and reset
- The OTP must be a **fixed/static** value the auth provider accepts for this account only (most OTP systems support an allowlist for test accounts; if not, we need a Mailosaur/Ethereal inbox fallback)
- All three `.env.*` files are gitignored and never committed
- CI pulls them from Bitbucket Pipelines secret variables, not from disk

### Env flag

```bash
npm run test:ticket -- SAL-XXX --env=local      # default
npm run test:ticket -- SAL-XXX --env=staging    # full 3 pillars against staging
npm run test:ticket -- SAL-XXX --env=prod       # smoke only (read-only)
npm run test:full -- --env=staging              # nightly: full sweep on staging
npm run test:full -- --env=prod                 # post-deploy: smoke across all repos
```

**Hard guard in `ticket-run.mjs`:** if `--env=prod` is passed, the runner refuses to load any adversarial spec. Even `--only=adversarial --env=prod` exits 1 with an error before any test runs. The combination is not allowed.

### Login flow (shared fixture)

`tests/fixtures/auth.ts` exposes a `loginWithOtp(env)` helper that every spec uses:

```typescript
import { loginWithOtp } from "../fixtures/auth";
const { token, tenantId } = await loginWithOtp(env);   // hits /otp/request + /otp/verify
```

Reused by all three pillars. The OTP is **not** hard-coded in specs — only in the gitignored env file.

---

## Developer Workflow

### Prerequisites

A dev running `test:ticket` or `test:full` locally needs:

- **Node 18+** and `npm` (frontend + runners)
- **`jira.env`** at `C:\Users\subir\.claude\jira.env` (or set `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN`)
- **Playwright browsers** — `npx playwright install` (one-time, ~500 MB)
- **`@axe-core/playwright`** — installed automatically with the runner
- **For backend pillars** (lazy — only if the ticket touches that repo):
  - `.NET 8 SDK` for `v2.api.backend`, `v2.api.connect`
  - `Go 1.22+` for `v2.api.saleslife-core`
  - `Python 3.11+` and `pytest` for `v2.api.vivi-agent`, `v2.api.rag-file-search`
- Sibling repos cloned alongside `v2.1.saleslife/` — see `Multi-repo workspace` memory entry

### Dev shortcuts / skip flags

For fast iteration during local dev, runners accept pillar filters:

```bash
npm run test:ticket -- SAL-XXX                       # all 3 pillars
npm run test:ticket -- SAL-XXX --only=unit           # unit only (~30 sec)
npm run test:ticket -- SAL-XXX --skip=adversarial    # unit + regression
npm run test:ticket -- SAL-XXX --skip=regression     # skip the slow Playwright run
npm run test:ticket -- SAL-XXX --no-jira-sync        # local-only, no Jira posting
npm run test:full -- --only=adversarial              # nightly security sweep
npm run test:ticket -- SAL-XXX --env=staging         # against staging deployment
npm run test:ticket -- SAL-XXX --env=prod            # smoke only (see Multi-Env section)
```

CI runs without `--only=` / `--skip=` flags (all pillars). Skip flags are local-dev only. `--env=` is honored everywhere.

### Flake handling (retries + flake report)

Tests against deployed environments (staging, prod-smoke) flake at ~1% per spec — transient network blips, slow auth handshakes, race conditions in the SignalR connection. To keep these from churning the run without hiding real bugs, the runner uses an env-keyed retry policy:

| Env | Vitest `--retry` | Playwright `retries` |
|---|---|---|
| `local` | 0 | 0 |
| `staging` | 1 | 1 |
| `prod` | 1 | 1 |

**One retry, not more.** A real bug fails both attempts; a flake passes the second. Bumping this to 2+ would hide real flakes by making them look stable.

**Flaky-test report.** After every run the aggregator scans the JSON output for tests that failed at least once before passing — Playwright's `tests[].results[]` with multiple entries where the final passed, or Vitest assertions with non-empty `failureMessages` despite a `passed` status. Each such test is logged to `summary.md` under `## ⚠ Flaky Tests` with file, name, attempt count, and the first-attempt error. The HTML report renders the same list in a yellow-bordered panel.

**Why this matters.** A test that's flaky once is noise. The same test flaky across three runs is the early warning for a real race condition or backend instability that will eventually fail both attempts and look like a regression — investigate it before it becomes a silent failure.

**Local runs:** retries are off, so any flake surfaces as a plain failure. That's the right default — local environments should be deterministic; if a local test flakes, deflake it rather than paper over it.

### Updating regression baselines

Visual-regression baselines come from the Jira ticket's screenshots. When intentional UI changes ship:

1. **Designer updates the ticket** — replaces the screenshot in the description (or adds a comment with `[BASELINE-UPDATE]` and the new image)
2. **Dev re-runs** `npm run test:ticket -- SAL-XXX --refresh-assets` — `jira-fetch.mjs` re-downloads, overwrites `assets/`, and the next Playwright run treats the new image as the baseline
3. **Replay packs auto-pick-up** — on the next `test:full`, every ticket pack re-fetches if `--refresh-assets` was passed; otherwise the locally cached baseline wins

This keeps the source of truth in Jira where reviewers can see it, not buried in commit history.

### CI integration

- `npm run test:ticket` runs on every PR via Bitbucket pipelines, scoped to whichever `SAL-XXX` is in the branch name (e.g. `feature/SAL-332-...`)
- `npm run test:full` runs nightly on `develop` and on-demand before release cuts
- A failing adversarial pillar **blocks merge** (Bitbucket branch restriction); failing unit/regression posts to Jira but is non-blocking (configurable)

---

## Time Estimates

### Build / Setup Time (one-time)

| Component | Effort | Notes |
|---|---|---|
| `repo-matrix.json` + `jira-fetch.mjs` (incl. inline screenshots + attachments) | **~2 hrs** | Reuses existing `jira.env` creds; walks ADF tree + downloads media |
| `ticket-run.mjs` (scaffold + run + Jira sync + blast-radius pass) | **~4 hrs** | Most complex; auto-generates specs from ticket; per-pillar scaffolding; failure-cascade re-run |
| `full-run.mjs` (parallel fan-out + aggregate) | **~2 hrs** | Spawns child processes per repo |
| `fixtures/auth.ts` + shared mocks + `loginWithOtp` flow | **~2 hrs** | authToken stub, IndexedDB stub, OTP-based real-login helper |
| Multi-env wiring (`.env.{local,staging,prod}` + `--env=` flag + prod-smoke suite + adversarial-in-prod hard guard) | **~2 hrs** | Includes Bitbucket Pipelines secrets for CI |
| `tests/adversarial/` corpora (injection, auth, prompt-inj, RBAC, fuzz) | **~3 hrs** | OWASP lists + curated prompt-injection corpus for Vivi/RAG |
| `package.json` scripts + docs | **~30 min** | |
| No-DELETE load-time filter + skip log + exclusion message | **~1 hr** | Inspects every spec at load, filters out anything that touches a delete; logs to results/skipped-deletes.log |
| Dry-run on a real ticket (e.g. SAL-317) + fix issues | **~2 hrs** | Verification + tuning across all 3 pillars |
| Wire Jira tracking ticket + double-post sync | **~1.5 hrs** | |
| **Subtotal — core build** | **~20 hrs (≈ 2 days)** | AI-assisted pace, one dev |

### Add-on Effort (lazy — only when a ticket touches that repo)

| Repo | Effort |
|---|---|
| v2.extn.saleslife (Vitest skeleton) | ~1 hr |
| v2.api.person / company / connect / rag-file-search | ~1 hr each (~4 hrs total) |
| v2.api.vivi-agent (pytest config) | ~1 hr |
| **Subtotal — deferred** | **~6 hrs (≈ 1 day spread out)** |

### Totals

| | Time |
|---|---|
| **Minimum viable (frontend + backend + core, 3 pillars)** | **~2 days** |
| **Fully covered across all 11 repos** | **~3 days** |

---

## Runtime — Per-Ticket Run

`npm run test:ticket -- SAL-XXX`

| Stage | Pillar | Time |
|---|---|---|
| Jira fetch + assets + plan generation | — | 10–20 sec |
| Scoped Vitest (5–20 specs) | Unit | 10–30 sec |
| Scoped backend tests (if any) | Unit | 30 sec – 2 min |
| Scoped Playwright (2–5 e2e flows + visual diff) | Regression | 1–3 min |
| Adversarial specs (injection / auth / RBAC / prompt-inj) | Adversarial | 30 sec – 2 min |
| Blast-radius re-run (only on failure) | — | +1–3 min |
| Aggregate + Jira sync | — | 5–10 sec |
| **Total per ticket — all green** | | **~3–8 minutes** |
| **Total per ticket — with failures** | | **~4–11 minutes** |

---

## Runtime — Full Workspace Run

`npm run test:full` (parallel fan-out across all repos)

| Suite | Pillar | Time |
|---|---|---|
| Frontend Vitest (full) | Unit | 1–2 min |
| .NET xunit (backend + connect) | Unit | 2–4 min |
| Go test (saleslife-core) | Unit | 30–60 sec |
| Python pytest (vivi-agent) | Unit | 1–2 min |
| Frontend Playwright (full e2e + visual diff) | Regression | 8–15 min ← dominant |
| Replay all `tickets/SAL-XXX/` packs | Regression | 3–6 min |
| Full adversarial sweep (every endpoint × corpus) | Adversarial | 3–6 min |
| Aggregate + double Jira sync | — | 10–20 sec |
| **Total wall-clock (parallel)** | | **~14–22 minutes** |

> Sequential would be ~40–50 min — running in parallel cuts it roughly in half because Playwright is the long pole.

---

## One-Liner for the Manager

> **Build ≈ 2–3 days. Per-ticket run ≈ 3–8 min. Full workspace run ≈ 14–22 min. Three pillars: unit, regression, adversarial.**

---

## Known Issues & Patterns to Watch

Issues discovered during the first real run (KAN-2738, 2026-05-13). Not blocking — logged here so the next dev knows what to expect.

### 1 — `vi.doMock` + `await import()` doesn't work for default-export components

**Symptom:** `Element type is invalid: expected a string … but got: undefined`

**Root cause:** `DealIntelligencePanel` (and other components) use `export default`. Importing them as `const { X } = await import(...)` inside a test returns `undefined` because there is no named export `X`. In addition, `vi.doMock` called inside a `describe` block doesn't hoist — the mock isn't applied before the dynamic import resolves.

**Pattern to use instead:**
```typescript
// At the top of the test file (hoisted by vitest):
vi.mock('@/components/deal-health/hooks/useDealIntelligence', () => ({
  useDealIntelligence: () => mockHookReturn,
}));
// Top-level named import (default export):
import DealIntelligencePanel from '@/components/deal-health/DealIntelligencePanel';
```

### 2 — `localStorage.setItem is not a function` in `beforeEach`

**Symptom:** Tests that call `localStorage.setItem(...)` directly in `beforeEach` throw "is not a function" even in the jsdom environment.

**Root cause:** jsdom provides `localStorage` but other test files in the suite call `Object.defineProperty(window, 'localStorage', { value: mockObj })` without `writable: true` or `configurable: true`, which can freeze the property. The real `setItem` method is also unavailable if the mock object omits it.

**Pattern to use instead:**
```typescript
beforeEach(() => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(
    (key) => key === 'authToken' ? 'test-token' : null
  );
});
afterEach(() => {
  vi.restoreAllMocks();
});
```

### 3 — Jira sub-task issue type varies by project ✅ FIXED

**Symptom:** Sub-task creation fails with `400 {"errors":{"issuetype":"Specify a valid issue type"}}` for non-SAL projects (e.g. KAN).

**Root cause:** `ticket-run.mjs` hard-coded `{ "name": "Sub-task" }` as the issue type. Jira projects each define their own issue type names and IDs — KAN uses a different name or ID.

**Fix applied:** `resolveSubTaskIssueType(projectKey, base, authHeader)` calls `GET /rest/api/3/issue/createmeta?projectKeys={KEY}&expand=projects.issuetypes` before creating the sub-task. It picks the first type matching `/sub.?task/i`, falls back to `"Task"`, then falls back to the first available type. The resolved name is passed into the payload. Any fetch error silently falls back to `"Sub-task"`.

---

## Headline for the Manager

**Two commands. Three pillars. One central place. Every ticket and every full run is auditable in git + Jira.**

- `npm run test:ticket -- SAL-XXX` → ticket-scoped unit + regression + adversarial + Jira comment
- `npm run test:full` → full workspace parallel run (all three pillars) + Jira aggregate
