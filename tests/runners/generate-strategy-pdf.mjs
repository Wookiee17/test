#!/usr/bin/env node
/**
 * generate-strategy-pdf.mjs
 * Renders the testing strategy as a PDF with today's new additions highlighted in green.
 * Usage: node tests/runners/generate-strategy-pdf.mjs
 */

import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const OUT_DIR   = path.join(REPO_ROOT, 'tests', 'results');
const OUT_FILE  = path.join(OUT_DIR, 'testing-strategy.pdf');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', system-ui, sans-serif;
    font-size: 11px;
    line-height: 1.6;
    color: #1a1a1a;
    padding: 32px 40px;
    background: #fff;
  }
  h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; color: #111; }
  h2 { font-size: 15px; font-weight: 700; margin: 22px 0 8px; color: #111; border-bottom: 2px solid #e5e7eb; padding-bottom: 4px; }
  h3 { font-size: 12px; font-weight: 700; margin: 14px 0 6px; color: #374151; }
  p  { margin-bottom: 8px; }
  ul { margin: 6px 0 8px 18px; }
  li { margin-bottom: 3px; }
  code {
    background: #f3f4f6;
    border: 1px solid #e5e7eb;
    border-radius: 3px;
    padding: 1px 5px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 10px;
  }
  pre {
    background: #1e293b;
    color: #e2e8f0;
    border-radius: 6px;
    padding: 12px 14px;
    margin: 8px 0;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 10px;
    line-height: 1.5;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-all;
  }
  pre .cmd { color: #86efac; font-weight: 600; }
  pre .comment { color: #94a3b8; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    font-size: 10.5px;
  }
  th {
    background: #f1f5f9;
    text-align: left;
    padding: 6px 10px;
    border: 1px solid #e2e8f0;
    font-weight: 600;
    color: #374151;
  }
  td {
    padding: 5px 10px;
    border: 1px solid #e2e8f0;
    vertical-align: top;
  }
  tr:nth-child(even) td { background: #f9fafb; }

  /* ── today badge ── */
  .today-badge {
    display: inline-block;
    background: #16a34a;
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.5px;
    padding: 1px 7px;
    border-radius: 999px;
    margin-left: 8px;
    vertical-align: middle;
    text-transform: uppercase;
  }

  /* ── green highlight sections ── */
  .new-section {
    background: #f0fdf4;
    border: 1.5px solid #86efac;
    border-radius: 8px;
    padding: 14px 16px;
    margin: 14px 0;
  }
  .new-section h2, .new-section h3 {
    color: #15803d;
    border-bottom-color: #bbf7d0;
  }
  .new-section table th { background: #dcfce7; border-color: #bbf7d0; }
  .new-section table td { border-color: #bbf7d0; }
  .new-section table tr:nth-child(even) td { background: #f0fdf4; }
  .new-section pre { background: #14532d; }
  .new-section code { background: #dcfce7; border-color: #86efac; color: #14532d; }

  .rule-block {
    background: #fef2f2;
    border-left: 4px solid #ef4444;
    padding: 10px 14px;
    margin: 8px 0;
    border-radius: 0 6px 6px 0;
  }
  .rule-block.green {
    background: #f0fdf4;
    border-left-color: #16a34a;
  }

  .subtitle { color: #6b7280; font-size: 11px; margin-bottom: 20px; }
  .section-divider { border: none; border-top: 1px solid #e5e7eb; margin: 18px 0; }
  .tag { display: inline-block; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; border-radius: 4px; font-size: 9px; padding: 1px 6px; margin: 1px; }
  .tag.red { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .tag.green { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  blockquote {
    border-left: 3px solid #d1d5db;
    padding: 4px 12px;
    color: #6b7280;
    font-style: italic;
    margin: 8px 0;
  }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 8px 0; }
  .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; }
  .card.green { background: #f0fdf4; border-color: #86efac; }
</style>
</head>
<body>

<h1>SalesLife v2.1 — Workspace Testing Strategy</h1>
<p class="subtitle">Branch: <code>feature/SAL-332-workspace-testing-strategy</code> &nbsp;·&nbsp; Jira: <a href="https://saleslifejira.atlassian.net/browse/SAL-332">SAL-332</a> &nbsp;·&nbsp; Generated: 2026-05-13</p>

<!-- ══════════════════════════════════════════════════════ -->
<!-- TODAY'S ADDITIONS  -->
<!-- ══════════════════════════════════════════════════════ -->

<h2>What's New Today <span class="today-badge">2026-05-13</span></h2>
<p>The three sections below were added in today's session. They are highlighted in green throughout this document.</p>

<div class="new-section">
  <h3>1 · No DB Migrations Rule</h3>
  <p>Hard project rule: no test in any pillar may touch database migrations. Added to strategy, enforcement added to <code>ticket-run.mjs</code>, and saved to persistent memory.</p>
</div>

<div class="new-section">
  <h3>2 · Credential Guard for Playwright</h3>
  <p><code>checkCredentials()</code> added to <code>ticket-run.mjs</code> — hard-stops before regression or adversarial pillars if <code>tests/.env.{env}</code> is missing or incomplete. Claude will always ask for env + email + OTP before invoking a Playwright run.</p>
</div>

<div class="new-section">
  <h3>3 · Two Playwright Setups Documented</h3>
  <p>Clarified the two separate Playwright setups (hand-written e2e vs auto-scaffolded ticket specs) and their separate credential file locations.</p>
</div>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- HARD RULES  -->
<!-- ══════════════════════════════════════════════════════ -->

<h2>Project Rules (Hard — No Exceptions)</h2>

<div class="rule-block">
  <h3>🛑 No DELETE in Any Test</h3>
  <p>No test — unit, regression, or adversarial — may exercise a DELETE operation. This includes HTTP <code>DELETE</code> verb, soft-delete UI flows, "remove/destroy/archive" actions, cascading-delete fuzz, and teardown that deletes records.</p>
  <p><strong>Enforcement:</strong> <code>ticket-run.mjs</code> scans every spec at load time and skips matches to <code>/\\bDELETE\\b/</code>, <code>/delete|destroy|remove|archive/i</code>. Skipped specs logged to <code>results/skipped-deletes.log</code> with attribution to <code>subir@saleslife.ai</code>. No override flag.</p>
</div>

<div class="rule-block green new-section">
  <h3>🛑 No DB Migrations in Any Test <span class="today-badge">NEW</span></h3>
  <p>No test may touch database migrations in any form: running/rolling-back migration scripts, creating/dropping tables via migration tooling, seeding via migration files, importing from migration modules, or testing migration logic itself.</p>
  <p><strong>Enforcement:</strong> <code>ticket-run.mjs</code> skips specs whose source matches <code>/migrat/i</code>, <code>alembic</code>, <code>flyway</code>, <code>liquibase</code>, <code>ef database update</code>, <code>schema:load</code>, or imports from <code>migration|migrate|schema</code> paths. Logged to <code>results/skipped-migrations.log</code>. No override flag.</p>
  <p><strong>Attribution:</strong> <code>subir@saleslife.ai</code> — treat as inviolable.</p>
</div>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- CREDENTIALS  -->
<!-- ══════════════════════════════════════════════════════ -->

<div class="new-section">
  <h2>Credentials Required for Playwright Tests <span class="today-badge">NEW</span></h2>
  <p><strong>Unit tests</strong> (Vitest / xunit / go test / pytest) run fully mocked — no credentials needed.</p>
  <p><strong>Regression + adversarial</strong> use Playwright against a real environment. Before running either, always confirm:</p>
  <ul>
    <li>Which environment? — <code>local</code>, <code>staging</code>, or <code>prod</code></li>
    <li>Test account email for that environment</li>
    <li>OTP / one-time password</li>
  </ul>
  <h3>Credential file — <code>tests/.env.{env}</code></h3>
  <pre>TEST_USER_EMAIL=qa-bot@saleslife.ai
TEST_USER_OTP=123456
API_BASE_URL=https://api.saleslife.ai
APP_BASE_URL=https://app.saleslife.ai
TENANT_ID=your-test-tenant-id</pre>
  <p>Gitignored — never committed. Copy from <code>tests/.env.example</code>.</p>
  <h3>Runner enforcement</h3>
  <p><code>checkCredentials(args)</code> in <code>ticket-run.mjs</code> fires before any Playwright pillar. If the file is missing or any of the five keys are absent → hard exit with exact list of what's missing. No silent fallback.</p>
</div>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- TWO PLAYWRIGHT SETUPS  -->
<!-- ══════════════════════════════════════════════════════ -->

<div class="new-section">
  <h2>Where Playwright Tests Live — Two Setups <span class="today-badge">NEW</span></h2>

  <div class="two-col">
    <div class="card green">
      <h3>Setup 1 — Hand-written e2e</h3>
      <p><strong>Location:</strong> <code>tests/e2e/specs/</code></p>
      <p><strong>Config:</strong> <code>playwright.config.ts</code> (root) — <code>testDir: './tests/e2e/specs'</code></p>
      <p><strong>Credentials:</strong> <code>.env.local</code> in repo root, loaded by <code>dotenv</code> at config startup</p>
      <p><strong>Auth pattern:</strong> <code>setup</code> project runs <code>auth.setup.ts</code> → saves storage state → <code>chromium</code> depends on it</p>
      <p><strong>Run:</strong> <code>npx playwright test</code></p>
      <p><strong>Specs:</strong> deal-activity-provider-icon, vivi, deal-meeting-intelligence</p>
    </div>
    <div class="card green">
      <h3>Setup 2 — Auto-scaffolded ticket specs</h3>
      <p><strong>Location:</strong> <code>tests/tickets/*/specs/regression/</code> + <code>adversarial/</code></p>
      <p><strong>Config:</strong> Same <code>playwright.config.ts</code> — path arg overrides <code>testDir</code></p>
      <p><strong>Credentials:</strong> <code>tests/.env.{env}</code>, loaded at runtime by <code>loginWithOtp()</code></p>
      <p><strong>Auth pattern:</strong> <code>loginWithOtp()</code> → OTP → token → <code>playwrightStorageState()</code></p>
      <p><strong>Run:</strong> spawned by <code>ticket-run.mjs</code></p>
      <p><strong>Specs:</strong> auto-generated stubs per ticket (all <code>test.fixme</code> until filled)</p>
    </div>
  </div>

  <h3>Credential file map</h3>
  <table>
    <tr><th>Setup</th><th>Credential file</th><th>Who loads it</th></tr>
    <tr><td>e2e hand-written</td><td><code>.env.local</code> (repo root)</td><td><code>playwright.config.ts</code> via dotenv at startup</td></tr>
    <tr><td>Ticket specs</td><td><code>tests/.env.{local|staging|prod}</code></td><td><code>loginWithOtp()</code> at test runtime</td></tr>
  </table>
  <blockquote>The two credential files are separate. Filling in one does not affect the other. Keep both up to date.</blockquote>
</div>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- THREE PILLARS  -->
<!-- ══════════════════════════════════════════════════════ -->

<h2>Three Pillars of Testing</h2>
<table>
  <tr><th>Pillar</th><th>What it proves</th><th>Runners</th></tr>
  <tr><td><strong>1. Unit</strong></td><td>Each function/component/API handler behaves correctly in isolation, including all branches</td><td>Vitest (frontend), xunit (.NET), <code>go test</code>, pytest</td></tr>
  <tr><td><strong>2. Regression</strong></td><td>Nothing previously shipped has broken — UI looks the same, every prior ticket pack still passes</td><td>Playwright (visual diff vs Jira screenshots) + replay of every <code>tickets/SAL-XXX/</code> pack</td></tr>
  <tr><td><strong>3. Adversarial</strong></td><td>System resists hostile inputs — security, abuse, edge cases</td><td>Adversarial corpus (<code>tests/adversarial/</code>) — OWASP Top 10, prompt-injection, RBAC bypass, fuzz, race</td></tr>
</table>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- ALL COMMANDS  -->
<!-- ══════════════════════════════════════════════════════ -->

<h2>All Commands — Complete Reference</h2>

<h3>Per-ticket runner — <code>npm run test:ticket</code></h3>
<pre><span class="cmd">npm run test:ticket -- SAL-XXX</span>                    <span class="comment"># all 3 pillars</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --only=unit</span>         <span class="comment"># unit pillar only (no credentials needed)</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --only=regression</span>   <span class="comment"># regression (Playwright) only</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --only=adversarial</span>  <span class="comment"># adversarial only</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --skip=adversarial</span>  <span class="comment"># unit + regression</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --skip=regression</span>   <span class="comment"># unit + adversarial</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --env=staging</span>       <span class="comment"># run against staging environment</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --env=prod</span>          <span class="comment"># prod smoke (adversarial blocked)</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --no-jira-sync</span>      <span class="comment"># skip posting results to Jira</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --refresh-assets</span>    <span class="comment"># re-download Jira screenshots/attachments</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --grep "test name"</span>  <span class="comment"># filter tests by name pattern</span>
<span class="cmd">npm run test:ticket -- SAL-XXX --dry-run</span>           <span class="comment"># plan only, do not execute tests</span></pre>

<h3>Full workspace runner — <code>npm run test:full</code></h3>
<pre><span class="cmd">npm run test:full</span>                                   <span class="comment"># all tickets × all 3 pillars</span>
<span class="cmd">npm run test:full -- --env=staging</span>                 <span class="comment"># nightly staging sweep</span>
<span class="cmd">npm run test:full -- --env=prod</span>                    <span class="comment"># post-deploy smoke only</span>
<span class="cmd">npm run test:full -- --only=unit</span>                   <span class="comment"># unit sweep across all tickets</span>
<span class="cmd">npm run test:full -- --only=adversarial</span>            <span class="comment"># security sweep only</span>
<span class="cmd">npm run test:full -- --skip=regression</span>             <span class="comment"># unit + adversarial only</span>
<span class="cmd">npm run test:full -- --tickets=SAL-317,SAL-332</span>    <span class="comment"># specific tickets only</span>
<span class="cmd">npm run test:full -- --no-jira-sync</span>                <span class="comment"># skip all Jira sync</span>
<span class="cmd">npm run test:full -- --concurrency=8</span>               <span class="comment"># parallel workers (default: 4)</span></pre>

<h3>Hand-written e2e tests (Playwright)</h3>
<pre><span class="cmd">npx playwright test</span>                                 <span class="comment"># run all e2e specs (tests/e2e/specs/)</span>
<span class="cmd">npx playwright test --headed</span>                        <span class="comment"># run with visible browser</span>
<span class="cmd">npx playwright test --ui</span>                            <span class="comment"># interactive Playwright UI mode</span>
<span class="cmd">npx playwright show-report tests/e2e/reports</span>        <span class="comment"># open HTML report after a run</span></pre>

<h3>Unit tests (Vitest)</h3>
<pre><span class="cmd">npx vitest run</span>                                      <span class="comment"># run all unit tests once</span>
<span class="cmd">npx vitest run --reporter=verbose</span>                   <span class="comment"># verbose output</span>
<span class="cmd">npx vitest watch</span>                                    <span class="comment"># watch mode during development</span>
<span class="cmd">npx vitest run tests/tickets/KAN-2738</span>               <span class="comment"># run a specific ticket's unit specs</span></pre>

<h3>Jira asset fetcher</h3>
<pre><span class="cmd">node tests/runners/jira-fetch.mjs SAL-XXX</span>           <span class="comment"># fetch ticket + assets into tests/tickets/SAL-XXX/</span>
<span class="cmd">node tests/runners/jira-fetch.mjs SAL-XXX --force</span>   <span class="comment"># re-fetch even if already cached</span></pre>

<h3>PDF generator (this document)</h3>
<pre><span class="cmd">node tests/runners/generate-strategy-pdf.mjs</span>        <span class="comment"># regenerate tests/results/testing-strategy.pdf</span></pre>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- KNOWN ISSUES  -->
<!-- ══════════════════════════════════════════════════════ -->

<h2>Known Issues &amp; Patterns to Watch</h2>

<h3>Issue 1 — <code>vi.doMock</code> + default-export components</h3>
<p><code>vi.doMock()</code> called inside a <code>describe</code> block does not hoist — the mock isn't applied before the dynamic import resolves. Combined with <code>export default</code>, <code>const { Component } = await import(...)</code> returns <code>undefined</code>.</p>
<p><strong>Fix pattern:</strong></p>
<pre>// top-level — hoisted before all imports
vi.mock('@/components/deal-health/hooks/useDealIntelligence', () => ({
  useDealIntelligence: () => mockHookReturn,
}));
import DealIntelligencePanel from '@/components/deal-health/DealIntelligencePanel';</pre>

<h3>Issue 2 — <code>localStorage.setItem is not a function</code> in beforeEach</h3>
<p>Direct <code>localStorage.setItem()</code> calls in <code>beforeEach</code> fail when other test files have frozen the property via <code>Object.defineProperty(window, 'localStorage', ...)</code> without <code>configurable: true</code>.</p>
<p><strong>Fix pattern:</strong></p>
<pre>vi.spyOn(Storage.prototype, 'getItem').mockImplementation(
  (key) => key === 'authToken' ? 'test-token' : null
);</pre>

<h3>Issue 3 — Jira sub-task issue type varies by project</h3>
<p>Hardcoding <code>issuetype: { name: "Sub-task" }</code> works for the SAL project but fails with 400 for other projects (e.g. KAN). The valid issue type name/ID differs per Jira project.</p>
<p><strong>Fix pattern:</strong> Fetch <code>GET /rest/api/3/issue/createmeta?projectKeys={KEY}&amp;expand=projects.issuetypes</code> first, find a match for <code>/sub.?task/i</code>, fall back to "Task" if none found.</p>

<hr class="section-divider"/>

<!-- ══════════════════════════════════════════════════════ -->
<!-- FOLDER STRUCTURE  -->
<!-- ══════════════════════════════════════════════════════ -->

<h2>Folder Structure</h2>
<pre>tests/
├── runners/
│   ├── ticket-run.mjs          <span class="comment"># per-ticket orchestrator</span>
│   ├── full-run.mjs            <span class="comment"># full workspace runner</span>
│   ├── jira-fetch.mjs          <span class="comment"># Jira asset downloader</span>
│   ├── generate-strategy-pdf.mjs  <span class="comment"># this PDF generator</span>
│   └── repo-matrix.json        <span class="comment"># maps 11 repos → test commands</span>
├── tickets/
│   └── SAL-XXX/
│       ├── ticket.json         <span class="comment"># raw Jira API response</span>
│       ├── description.md      <span class="comment"># ADF → Markdown</span>
│       ├── plan.md             <span class="comment"># auto-generated test plan</span>
│       ├── assets/             <span class="comment"># Jira screenshots + attachments</span>
│       ├── specs/
│       │   ├── unit/           <span class="comment"># Vitest specs</span>
│       │   ├── regression/     <span class="comment"># Playwright specs</span>
│       │   └── adversarial/    <span class="comment"># security specs</span>
│       └── results/            <span class="comment"># run output (gitignored)</span>
├── e2e/
│   ├── specs/                  <span class="comment"># hand-written Playwright specs</span>
│   └── reports/                <span class="comment"># HTML + JSON reports</span>
├── adversarial/
│   ├── injection/              <span class="comment"># XSS, SQLi, command-injection payloads</span>
│   ├── auth/                   <span class="comment"># tampered tokens, CSRF vectors</span>
│   ├── prompt-injection/       <span class="comment"># direct + indirect + exfiltration</span>
│   ├── rbac/                   <span class="comment"># IDOR template</span>
│   └── fuzz/                   <span class="comment"># oversized payloads</span>
├── fixtures/
│   └── auth.ts                 <span class="comment"># loginWithOtp(), authHeaders(), playwrightStorageState()</span>
├── results/                    <span class="comment"># full-run output (gitignored)</span>
├── .env.example                <span class="comment"># credential template</span>
└── TESTING-STRATEGY.md         <span class="comment"># this document (source)</span></pre>

</body>
</html>`;

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.setContent(html, { waitUntil: 'networkidle' });

  await page.pdf({
    path: OUT_FILE,
    format: 'A4',
    printBackground: true,
    margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' },
  });

  await browser.close();

  console.log(`\n✅  PDF generated: tests/results/testing-strategy.pdf\n`);
}

main().catch((err) => { console.error(err); process.exit(1); });
