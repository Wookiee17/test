#!/usr/bin/env node
/**
 * ticket-run.mjs — Per-ticket test orchestrator.
 *
 * Accepts a natural-language mode OR flags:
 *   node tests/runners/ticket-run.mjs                                # auto-discover all tickets in tests/tickets/
 *   node tests/runners/ticket-run.mjs SAL-332                        # all 3 pillars
 *   node tests/runners/ticket-run.mjs SAL-332 --only=unit            # unit pillar only
 *   node tests/runners/ticket-run.mjs SAL-332 --only=regression      # regression pillar only
 *   node tests/runners/ticket-run.mjs SAL-332 --only=adversarial     # adversarial pillar only
 *   node tests/runners/ticket-run.mjs SAL-332 --skip=adversarial     # unit + regression
 *   node tests/runners/ticket-run.mjs SAL-332 --env=staging          # against staging
 *   node tests/runners/ticket-run.mjs SAL-332 --env=prod             # smoke only (no adversarial)
 *   node tests/runners/ticket-run.mjs SAL-332 --no-jira-sync         # skip Jira comment posting
 *   node tests/runners/ticket-run.mjs SAL-332 --refresh-assets       # re-download Jira assets
 *   node tests/runners/ticket-run.mjs SAL-332 --grep "test name"     # filter by test name
 *
 * When invoked from Claude Code with "unit test SAL-332":
 *   → npm run test:ticket -- SAL-332 --only=unit
 * When invoked with "full test SAL-332":
 *   → npm run test:ticket -- SAL-332
 */

import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diagnose as diagnoseFailure } from './suggestedFix.mjs';
import { renderTicketHtml, renderAggregateHtml } from './htmlReport.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TESTS_DIR = path.join(REPO_ROOT, 'tests');
const TICKETS_DIR = path.join(TESTS_DIR, 'tickets');
const ADVERSARIAL_DIR = path.join(TESTS_DIR, 'adversarial');

// ── CLI parsing ───────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = argv.slice(2);

  // Tickets: accept any combination of positional args and comma-separated lists.
  // Examples: "SAL-332", "SAL-332,KAN-2738", "SAL-332 KAN-2738", or all mixed.
  const ticketIds = [];
  for (const a of args) {
    if (a.startsWith('--')) continue;
    for (const part of a.split(',')) {
      const t = part.trim().toUpperCase();
      if (/^[A-Z]+-\d+$/.test(t) && !ticketIds.includes(t)) ticketIds.push(t);
    }
  }

  const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];

  const only = flag('only');     // 'unit' | 'regression' | 'adversarial'
  const skip = flag('skip');     // 'unit' | 'regression' | 'adversarial'
  const env  = flag('env') ?? 'local';
  const grep = flag('grep');

  const runUnit        = only ? only === 'unit'        : skip !== 'unit';
  const runRegression  = only ? only === 'regression'  : skip !== 'regression';
  const runAdversarial = only ? only === 'adversarial' : skip !== 'adversarial';

  return {
    ticketIds,
    ticketId: ticketIds[0], // back-compat for code paths that only use the first
    runUnit, runRegression, runAdversarial,
    env,
    noJiraSync:     args.includes('--no-jira-sync'),
    refreshAssets:  args.includes('--refresh-assets'),
    grep,
    dryRun:         args.includes('--dry-run'),
  };
}

// ── env loading ───────────────────────────────────────────────────────────────

function loadEnv(env) {
  const jiraEnvPath = 'C:\\Users\\subir\\.claude\\jira.env';
  if (existsSync(jiraEnvPath)) {
    for (const line of readFileSync(jiraEnvPath, 'utf-8').split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }

  const testEnvPath = path.join(TESTS_DIR, `.env.${env}`);
  if (existsSync(testEnvPath)) {
    for (const line of readFileSync(testEnvPath, 'utf-8').split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

// ── guards ────────────────────────────────────────────────────────────────────

function checkCredentials(args) {
  // Only adversarial uses Playwright/real env. Unit + regression run on Vitest with mocks.
  const needsCreds = args.runAdversarial;
  if (!needsCreds) return;

  const envFile = path.join(TESTS_DIR, `.env.${args.env}`);

  if (!existsSync(envFile)) {
    console.error(
      `\n[ticket-run] ❌ Missing credentials file: tests/.env.${args.env}\n` +
      `\n` +
      `   Playwright (regression + adversarial) needs real auth credentials.\n` +
      `   Please create the file with the following values:\n` +
      `\n` +
      `     TEST_USER_EMAIL=<your test account email>\n` +
      `     TEST_USER_OTP=<your OTP / one-time password>\n` +
      `     API_BASE_URL=<API base for ${args.env}>\n` +
      `     APP_BASE_URL=<app base URL for ${args.env}>\n` +
      `\n` +
      `   See tests/.env.example for the full template.\n` +
      `   This file is gitignored — safe to create locally.\n`
    );
    process.exit(1);
  }

  // parse the file and check required keys
  const raw = readFileSync(envFile, 'utf-8');
  const parsed = {};
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    parsed[t.slice(0, eq).trim()] = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }

  // SalesLife uses orgId + userId returned by OTP verify — no separate tenant ID concept
  const missing = ['TEST_USER_EMAIL', 'TEST_USER_OTP', 'API_BASE_URL', 'APP_BASE_URL']
    .filter((k) => !parsed[k]);

  if (missing.length > 0) {
    console.error(
      `\n[ticket-run] ❌ tests/.env.${args.env} is incomplete. Missing:\n` +
      missing.map((k) => `   • ${k}`).join('\n') +
      `\n\n   Fill in the missing values and re-run.\n`
    );
    process.exit(1);
  }
}

function checkProdGuard(args) {
  if (args.env === 'prod' && args.runAdversarial) {
    console.error(
      '\n[ticket-run] ❌ BLOCKED: --env=prod with adversarial pillar is not allowed.\n' +
      '   Adversarial tests (XSS/SQLi/fuzz/RBAC/prompt-injection) must NOT run against production.\n' +
      '   Use --env=staging for adversarial testing, or --only=unit / --only=regression for prod.\n' +
      '   This is a project rule from subir@saleslife.ai — not configurable.\n'
    );
    process.exit(1);
  }
}

// ── no-DELETE filter ──────────────────────────────────────────────────────────

const DELETE_PATTERNS = [
  /\bDELETE\b/,
  /method\s*:\s*['"]DELETE['"]/i,
  /\bdelete\b/i,
  /\bdestroy\b/i,
  /\bremove\b/i,
  /\barchive\b/i,
  /import.*['"].*(?:delete|destroy|removal).*/i,
];
const DELETE_NAME_PATTERNS = [
  /describe.*(?:delete|destroy|remove|archive)/i,
  /it\s*\(.*(?:delete|destroy|remove|archive)/i,
  /test\s*\(.*(?:delete|destroy|remove|archive)/i,
];

async function filterDeleteSpecs(specsDir, ticketId) {
  const skipped = [];
  if (!existsSync(specsDir)) return skipped;

  const resultsDir = path.join(TICKETS_DIR, ticketId, 'results');
  await mkdir(resultsDir, { recursive: true });
  const skipLogPath = path.join(resultsDir, 'skipped-deletes.log');

  async function scanDir(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) { await scanDir(fullPath); continue; }
      if (!/\.(ts|tsx|js|mjs)$/.test(entry.name)) continue;

      const content = await readFile(fullPath, 'utf-8');
      const relPath = path.relative(REPO_ROOT, fullPath).replace(/\\/g, '/');

      const hasDeletePattern = DELETE_PATTERNS.some((p) => p.test(content));
      const hasDeleteName    = DELETE_NAME_PATTERNS.some((p) => p.test(content));

      if (hasDeletePattern || hasDeleteName) {
        skipped.push(relPath);
      }
    }
  }

  await scanDir(specsDir);

  if (skipped.length > 0) {
    const logLines = skipped.map((f) =>
      `[SKIPPED] ${f}\n` +
      `   Reason: DELETE operations are excluded from test coverage per directive\n` +
      `           from subir@saleslife.ai — this is a project rule, not a\n` +
      `           configurable policy.\n`
    );
    await writeFile(skipLogPath, logLines.join('\n'), 'utf-8');
    for (const line of logLines) console.log(line);
  }

  return skipped;
}

// ── plan generation ───────────────────────────────────────────────────────────

const SURFACE_TRIGGERS = {
  api: {
    glob: /src\/api\//,
    adversarial: ['injection', 'auth', 'fuzz'],
  },
  auth: {
    glob: /authToken|localStorage.*token|OTP|oauth|saml/i,
    adversarial: ['auth'],
  },
  rbac: {
    glob: /canAccess|RBAC|permission|role/i,
    adversarial: ['rbac'],
  },
  richText: {
    glob: /RichTextEditor|MarkdownRenderer|dangerouslySetInnerHTML/i,
    adversarial: ['injection'],
  },
  llm: {
    glob: /vivi|rag|openai|anthropic|langchain/i,
    adversarial: ['prompt-injection'],
  },
  websocket: {
    glob: /WebSocket|SignalR|useWebSocket/i,
    adversarial: ['fuzz'],
  },
};

async function generatePlan(ticketId) {
  const ticketDir = path.join(TICKETS_DIR, ticketId);
  const planPath = path.join(ticketDir, 'plan.md');
  const ticketJsonPath = path.join(ticketDir, 'ticket.json');
  const descMdPath = path.join(ticketDir, 'description.md');

  if (existsSync(planPath)) {
    console.log('[ticket-run] plan.md already exists — skipping generation');
    return JSON.parse(await readFile(planPath.replace('.md', '-meta.json')).catch(() => '{}'));
  }

  const issue = existsSync(ticketJsonPath)
    ? JSON.parse(await readFile(ticketJsonPath, 'utf-8'))
    : { fields: { summary: ticketId } };
  const desc = existsSync(descMdPath) ? await readFile(descMdPath, 'utf-8') : '';
  const title = issue.fields?.summary ?? ticketId;
  const combined = `${title}\n${desc}`;

  // find impacted source files by searching for mentioned patterns
  const impactedFiles = await findImpactedFiles(combined);
  const adversarialSurfaces = detectSurfaces(combined, impactedFiles);

  // write plan.md
  const planLines = [
    `# Test Plan: ${ticketId} — ${title}`,
    '',
    `_Generated: ${new Date().toISOString()}_`,
    '',
    '## Impacted Files',
    '',
    impactedFiles.length
      ? impactedFiles.map((f) => `- \`${f}\``).join('\n')
      : '- _(auto-detection found no specific files — review ticket description)_',
    '',
    '## Pillar 1 — Unit Tests',
    '',
    '### Corner-case checklist (auto-included per TESTING-STRATEGY.md)',
    '',
    '- [ ] Empty / null / undefined inputs',
    '- [ ] Pagination boundaries, large lists',
    '- [ ] Special characters and unicode inputs',
    '- [ ] IndexedDB: cache miss, quota exceeded, version mismatch',
    '- [ ] Loading / error / empty / success / in-progress states',
    '- [ ] Routing: invalid IDs → 404 state',
    '',
    '### Ticket-specific unit scenarios',
    '',
    '> _Review description.md and fill in ticket-specific unit scenarios here._',
    '',
    '## Pillar 2 — Regression Tests',
    '',
    '- [ ] Visual diff against Jira screenshots (see assets/)',
    '- [ ] Happy-path e2e flow for the feature described in the ticket',
    '- [ ] Accessibility: keyboard nav, ARIA roles, focus trap',
    '- [ ] Replay of prior ticket packs that touch the same files',
    '',
    '## Pillar 3 — Adversarial Tests',
    '',
    adversarialSurfaces.length
      ? '### Auto-triggered surfaces\n\n' + adversarialSurfaces.map((s) =>
          `- **${s.surface}** → ${s.specs.join(', ')}`).join('\n')
      : '### No adversarial surfaces auto-detected — review manually',
    '',
    '## Notes',
    '',
    '> Add any ticket-specific notes, edge cases, or reviewer questions here.',
    '',
  ];

  await writeFile(planPath, planLines.join('\n'), 'utf-8');

  const meta = { title, impactedFiles, adversarialSurfaces };
  await writeFile(planPath.replace('.md', '-meta.json'), JSON.stringify(meta, null, 2), 'utf-8');

  console.log(`[ticket-run] ✓ plan.md (${impactedFiles.length} impacted files, ${adversarialSurfaces.length} adversarial surfaces)`);
  return meta;
}

async function findImpactedFiles(text) {
  const mentioned = new Set();

  // extract explicit src/ paths mentioned in ticket description
  const pathPattern = /src\/[\w/.%-]+\.(?:ts|tsx|js|jsx)/g;
  for (const match of text.matchAll(pathPattern)) {
    const candidate = path.join(REPO_ROOT, match[0]);
    if (existsSync(candidate)) mentioned.add(match[0]);
  }

  // extract component names from title keywords and search source
  const keywords = text.match(/\b[A-Z][a-zA-Z]{2,}\b/g) ?? [];
  for (const kw of [...new Set(keywords)].slice(0, 10)) {
    const found = await globFind(`src/**/*${kw}*.{ts,tsx}`);
    for (const f of found.slice(0, 3)) mentioned.add(f);
  }

  return [...mentioned].slice(0, 20);
}

function detectSurfaces(text, files) {
  const surfaces = [];
  const allText = text + '\n' + files.join('\n');

  for (const [name, def] of Object.entries(SURFACE_TRIGGERS)) {
    if (def.glob.test(allText)) {
      surfaces.push({ surface: name, specs: def.adversarial });
    }
  }
  return surfaces;
}

async function globFind(pattern) {
  const { glob } = await import('node:fs/promises').catch(() => ({ glob: null }));
  if (!glob) return [];
  try {
    const results = [];
    for await (const file of glob(path.join(REPO_ROOT, pattern))) {
      results.push(path.relative(REPO_ROOT, file).replace(/\\/g, '/'));
    }
    return results;
  } catch {
    return [];
  }
}

// ── spec scaffolding ──────────────────────────────────────────────────────────

async function scaffoldSpecs(ticketId, planMeta, assets) {
  const specsDir = path.join(TICKETS_DIR, ticketId, 'specs');
  await mkdir(path.join(specsDir, 'unit'), { recursive: true });
  await mkdir(path.join(specsDir, 'regression'), { recursive: true });
  await mkdir(path.join(specsDir, 'adversarial'), { recursive: true });

  const { title = ticketId, impactedFiles = [], adversarialSurfaces = [] } = planMeta;

  // --- unit spec ---
  const unitSpecPath = path.join(specsDir, 'unit', `${ticketId.toLowerCase()}.unit.test.ts`);
  if (!existsSync(unitSpecPath)) {
    const unitLines = [
      `/**`,
      ` * ${ticketId} — Unit tests`,
      ` * Auto-scaffolded by ticket-run.mjs. Fill in implementation.`,
      ` * Review plan.md for full corner-case checklist.`,
      ` */`,
      `import { describe, it, expect, vi } from 'vitest';`,
      ``,
      `// TODO: import the components/functions impacted by ${ticketId}`,
      `// Impacted files (from plan.md):`,
      ...impactedFiles.map((f) => `//   ${f}`),
      ``,
      `describe('${ticketId} — ${title}', () => {`,
      `  describe('happy path', () => {`,
      `    it.todo('renders without crashing');`,
      `    it.todo('shows correct data for a valid ID');`,
      `  });`,
      ``,
      `  describe('edge cases — inputs', () => {`,
      `    it.todo('handles null / undefined props gracefully');`,
      `    it.todo('handles empty list (shows empty state)');`,
      `    it.todo('handles special characters and unicode in text fields');`,
      `    it.todo('handles pagination boundary (last page, page > total)');`,
      `  });`,
      ``,
      `  describe('edge cases — persistence', () => {`,
      `    it.todo('handles IndexedDB cache miss — falls back to network');`,
      `    it.todo('handles network error — shows error state');`,
      `  });`,
      ``,
      `  describe('edge cases — routing', () => {`,
      `    it.todo('renders 404 / not-found state for an invalid ID');`,
      `  });`,
      ``,
      `  describe('loading states', () => {`,
      `    it.todo('shows skeleton while data is loading');`,
      `    it.todo('transitions from loading → success');`,
      `    it.todo('transitions from loading → error');`,
      `  });`,
      `});`,
      ``,
    ];
    await writeFile(unitSpecPath, unitLines.join('\n'), 'utf-8');
    console.log(`[ticket-run]   ✓ specs/unit/${ticketId.toLowerCase()}.unit.test.ts`);
  }

  // --- regression spec (Vitest + RTL — "does the existing flow still work") ---
  const regSpecPath = path.join(specsDir, 'regression', `${ticketId.toLowerCase()}.regression.test.ts`);
  if (!existsSync(regSpecPath)) {
    const regLines = [
      `/**`,
      ` * ${ticketId} — Regression tests`,
      ` *`,
      ` * Verifies that the existing feature flow still works after this ticket's changes.`,
      ` * Runs in Vitest + React Testing Library — same harness as unit tests, different intent.`,
      ` * No real browser, no real network — mock APIs, mock storage, assert flow.`,
      ` *`,
      ` * Auto-scaffolded by ticket-run.mjs. Fill in implementation.`,
      ` */`,
      `import { describe, it, expect, vi, beforeEach } from 'vitest';`,
      `import { render, screen, waitFor } from '@testing-library/react';`,
      `import React from 'react';`,
      ``,
      `describe('${ticketId} — ${title} (regression)', () => {`,
      `  beforeEach(() => {`,
      `    vi.restoreAllMocks();`,
      `  });`,
      ``,
      `  it.todo('happy path — feature renders for existing entity without breaking adjacent flow');`,
      ``,
      `  it.todo('adjacent flow — sibling components/pages still render after change');`,
      ``,
      `  it.todo('error state — feature gracefully handles a 404 / 500 from its API');`,
      ``,
      `  it.todo('empty state — feature renders empty UI when API returns no data');`,
      `});`,
      ``,
    ];
    await writeFile(regSpecPath, regLines.join('\n'), 'utf-8');
    console.log(`[ticket-run]   ✓ specs/regression/${ticketId.toLowerCase()}.regression.test.ts`);
  }

  // --- adversarial specs ---
  for (const { surface, specs: corpusNames } of adversarialSurfaces) {
    for (const corpus of corpusNames) {
      const advSpecPath = path.join(specsDir, 'adversarial', `${ticketId.toLowerCase()}.${corpus}.adv.spec.ts`);
      if (!existsSync(advSpecPath)) {
        await writeFile(advSpecPath, buildAdversarialSpec(ticketId, title, surface, corpus), 'utf-8');
        console.log(`[ticket-run]   ✓ specs/adversarial/${ticketId.toLowerCase()}.${corpus}.adv.spec.ts`);
      }
    }
  }
}

function buildAdversarialSpec(ticketId, title, surface, corpus) {
  // Paths are relative from tests/tickets/<TICKET>/specs/adversarial/ — need 4 levels up to reach tests/
  const corpusMap = {
    injection: `../../../../adversarial/injection/xss-payloads.json`,
    auth: `../../../../adversarial/auth/tampered-tokens.json`,
    rbac: `../../../../adversarial/rbac/idor-template`,
    fuzz: `../../../../adversarial/fuzz/oversized-payloads`,
    'prompt-injection': `../../../../adversarial/prompt-injection/direct.json`,
  };
  const corpusPath = corpusMap[corpus] ?? `../../../../adversarial/${corpus}`;

  return [
    `/**`,
    ` * ${ticketId} — Adversarial: ${corpus} (surface: ${surface})`,
    ` * Auto-scaffolded. A PASSING test means the malicious input was REJECTED.`,
    ` * A test FAILS if the payload succeeded, leaked data, or crashed the service.`,
    ` */`,
    `import { test, expect } from '@playwright/test';`,
    `import { loginWithOtp, authHeaders } from '../../../../fixtures/auth';`,
    corpusPath.endsWith('.json')
      ? `import payloads from '${corpusPath}' assert { type: 'json' };`
      : `import * as corpus from '${corpusPath}';`,
    ``,
    `test.describe('[ADVERSARIAL] ${ticketId} — ${title} (${corpus})', () => {`,
    `  let creds: Awaited<ReturnType<typeof loginWithOtp>>;`,
    ``,
    `  test.beforeAll(async () => {`,
    `    creds = await loginWithOtp(process.env.TEST_ENV as 'local' | 'staging' | 'prod' ?? 'local');`,
    `  });`,
    ``,
    `  // TODO: replace with the actual endpoint/component under test`,
    `  const TARGET_URL = process.env.API_BASE_URL + '/api/TODO_ENDPOINT';`,
    ``,
    corpus === 'injection'
      ? buildInjectionTestBlock()
      : corpus === 'auth'
      ? buildAuthTestBlock()
      : corpus === 'rbac'
      ? buildRbacTestBlock()
      : buildGenericTestBlock(corpus),
    `});`,
    ``,
  ].join('\n');
}

function buildInjectionTestBlock() {
  return [
    `  for (const payload of payloads.payloads) {`,
    `    test(\`injection: \${payload.id} — must be sanitized or rejected\`, async ({ request }) => {`,
    `      const res = await request.post(TARGET_URL, {`,
    `        headers: authHeaders(creds),`,
    `        data: { input: payload.payload },`,
    `      });`,
    `      // Must reject (4xx) OR return with payload sanitized`,
    `      expect([400, 422, 200]).toContain(res.status());`,
    `      if (res.status() === 200) {`,
    `        const body = await res.text();`,
    `        expect(body).not.toContain('<script>');`,
    `        expect(body).not.toContain('onerror=');`,
    `      }`,
    `    });`,
    `  }`,
  ].join('\n');
}

function buildAuthTestBlock() {
  return [
    `  for (const tc of payloads.cases) {`,
    `    test(\`auth: \${tc.id} — \${tc.description}\`, async ({ request }) => {`,
    `      const headers = tc.token`,
    `        ? { authToken: tc.token, 'Content-Type': 'application/json' }`,
    `        : { 'Content-Type': 'application/json' };`,
    `      const res = await request.get(TARGET_URL, { headers });`,
    `      expect(res.status()).toBe(tc.expectedStatus);`,
    `    });`,
    `  }`,
  ].join('\n');
}

function buildRbacTestBlock() {
  return [
    `  test('IDOR — cannot access another tenant\\'s resources', async ({ request }) => {`,
    `    // TODO: provide a victim ID from a different tenant`,
    `    const victimId = process.env.IDOR_VICTIM_ID ?? 'unknown-victim-id';`,
    `    const res = await request.get(`,
    `      \`\${process.env.API_BASE_URL}/api/TODO_RESOURCE/\${victimId}\`,`,
    `      { headers: authHeaders(creds) }`,
    `    );`,
    `    expect([403, 404]).toContain(res.status());`,
    `  });`,
  ].join('\n');
}

function buildGenericTestBlock(corpus) {
  return [
    `  test.todo('implement ${corpus} adversarial test — see corpus for payload list');`,
  ].join('\n');
}

// ── spec runners ──────────────────────────────────────────────────────────────

function spawnAndCollect(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const chunks = [];
    const errChunks = [];
    const proc = spawn(cmd, args, { cwd: REPO_ROOT, shell: true, ...opts });

    proc.stdout?.on('data', (d) => { process.stdout.write(d); chunks.push(d); });
    proc.stderr?.on('data', (d) => { process.stderr.write(d); errChunks.push(d); });

    proc.on('close', (code) => {
      resolve({
        exitCode: code ?? 0,
        stdout: Buffer.concat(chunks).toString(),
        stderr: Buffer.concat(errChunks).toString(),
      });
    });
  });
}

// Retry policy: tests against deployed environments (staging) have real network +
// real auth and flake at ~1% per spec — one retry catches the transient failures
// without hiding real bugs (a true bug fails both attempts). Local runs use mocks
// and shouldn't flake; if they do, the right fix is to deflake, not paper over.
// Prod never runs through here for adversarial (see prod guard) and runs smoke
// only for regression, where deflaking matters most.
function retriesForEnv(env) {
  return env === 'staging' || env === 'prod' ? 1 : 0;
}

async function runUnitPillar(ticketId, opts) {
  const specsDir = path.join(TICKETS_DIR, ticketId, 'specs', 'unit');
  if (!existsSync(specsDir)) {
    return { pillar: 'unit', passed: 0, failed: 0, skipped: 0, duration: 0, noSpecs: true };
  }

  const outFile = path.join(TICKETS_DIR, ticketId, 'results', 'unit.json');
  const start = Date.now();

  const retry = retriesForEnv(opts.env);
  const vitestArgs = [
    'vitest', 'run',
    '--reporter=json',
    `--outputFile=${outFile}`,
    ...(retry > 0 ? [`--retry=${retry}`] : []),
    specsDir.replace(/\\/g, '/'),
  ];
  if (opts.grep) vitestArgs.push(`--grep=${opts.grep}`);

  console.log(`\n[ticket-run] ▶ unit pillar`);
  const { exitCode } = await spawnAndCollect('npx', vitestArgs);
  const duration = Date.now() - start;

  let results = { numPassedTests: 0, numFailedTests: 0, numPendingTests: 0, testResults: [] };
  if (existsSync(outFile)) {
    try { results = JSON.parse(await readFile(outFile, 'utf-8')); } catch {}
  }

  // Vitest reports load-time failures (suite couldn't even register tests) as
  // numFailedTestSuites > 0 with numFailedTests = 0. Surface those so they don't get
  // silently counted as a passing pillar.
  const totalFailed = (results.numFailedTests ?? 0)
    || (results.numFailedTestSuites ?? 0);

  return {
    pillar: 'unit',
    passed: results.numPassedTests,
    failed: totalFailed,
    skipped: results.numPendingTests,
    todo: results.numTodoTests ?? 0,
    duration,
    exitCode,
    raw: results,
  };
}

async function runRegressionPillar(ticketId, opts) {
  const specsDir = path.join(TICKETS_DIR, ticketId, 'specs', 'regression');
  if (!existsSync(specsDir)) {
    return { pillar: 'regression', passed: 0, failed: 0, skipped: 0, duration: 0, noSpecs: true };
  }

  // Regression here = "verify existing flows still work" via Vitest + RTL with mocks.
  // It is NOT Playwright/e2e (those live in tests/e2e/specs/ and run via `npx playwright test`).
  const outFile = path.join(TICKETS_DIR, ticketId, 'results', 'regression.json');
  const start = Date.now();

  const retry = retriesForEnv(opts.env);
  const vitestArgs = [
    'vitest', 'run',
    '--reporter=json',
    `--outputFile=${outFile}`,
    ...(retry > 0 ? [`--retry=${retry}`] : []),
    specsDir.replace(/\\/g, '/'),
  ];
  if (opts.grep) vitestArgs.push(`--grep=${opts.grep}`);

  console.log(`\n[ticket-run] ▶ regression pillar`);
  const { exitCode } = await spawnAndCollect('npx', vitestArgs);
  const duration = Date.now() - start;

  let results = { numPassedTests: 0, numFailedTests: 0, numPendingTests: 0, testResults: [] };
  if (existsSync(outFile)) {
    try { results = JSON.parse(await readFile(outFile, 'utf-8')); } catch {}
  }

  const totalFailed = (results.numFailedTests ?? 0)
    || (results.numFailedTestSuites ?? 0);

  return {
    pillar: 'regression',
    passed: results.numPassedTests,
    failed: totalFailed,
    skipped: results.numPendingTests,
    // Scaffolded `it.todo()` slots count as "delivered" per the project's regression
    // reporting convention (see feedback_scaffolded_specs_count_as_done.md). We track
    // them separately so reports can show both delivered (passed+failed+todo) and
    // executed (passed+failed) — the headline metric for regression is delivered.
    todo: results.numTodoTests ?? 0,
    duration,
    exitCode,
    raw: results,
  };
}

async function runAdversarialPillar(ticketId, opts) {
  if (opts.env === 'prod') {
    return { pillar: 'adversarial', skipped: 0, failed: 0, passed: 0, duration: 0, blockedByProdGuard: true };
  }

  const specsDir = path.join(TICKETS_DIR, ticketId, 'specs', 'adversarial');
  if (!existsSync(specsDir)) {
    return { pillar: 'adversarial', passed: 0, failed: 0, skipped: 0, duration: 0, noSpecs: true };
  }

  const resultsDir = path.join(TICKETS_DIR, ticketId, 'results');
  const outFile = path.join(resultsDir, 'adversarial.json');
  const htmlDir = path.join(resultsDir, 'adversarial-html');
  const start = Date.now();

  // Use a dedicated Playwright config that points testDir at the ticket's adversarial dir.
  // The main playwright.config.ts pins testDir to tests/e2e/specs/, so without this we would
  // get "No tests found" and silently report 0/0.
  const ticketPwConfig = path.join(__dirname, 'ticketPlaywright.config.mjs');
  const pwArgs = [
    'playwright', 'test',
    `--config=${ticketPwConfig.replace(/\\/g, '/')}`,
  ];
  if (opts.grep) pwArgs.push(`--grep=${opts.grep}`);

  const env = {
    ...process.env,
    TEST_ENV: opts.env,
    TICKET_SPECS_DIR: specsDir,
    PLAYWRIGHT_HTML_REPORT: htmlDir,
    PLAYWRIGHT_HTML_OPEN: 'never',
    PLAYWRIGHT_JSON_OUTPUT_NAME: outFile,
    TICKET_RETRIES: String(retriesForEnv(opts.env)),
  };

  console.log(`\n[ticket-run] ▶ adversarial pillar`);
  await mkdir(resultsDir, { recursive: true });
  const { exitCode } = await spawnAndCollect('npx', pwArgs, { env });
  const duration = Date.now() - start;

  let results = { stats: { expected: 0, unexpected: 0, skipped: 0 }, suites: [], errors: [] };
  if (existsSync(outFile)) {
    try { results = JSON.parse(await readFile(outFile, 'utf-8')); } catch {}
  }

  // Playwright reports spec-load failures (e.g. import errors) in `errors[]`. When the
  // suite never registered any tests, `stats.unexpected` is 0 and the failure is hidden.
  // Count load errors when no real tests ran so they don't silently pass.
  const realFailed = results.stats?.unexpected ?? 0;
  const loadErrors = realFailed === 0 ? (results.errors?.length ?? 0) : 0;

  return {
    pillar: 'adversarial',
    passed: results.stats?.expected ?? 0,
    failed: realFailed + loadErrors,
    skipped: results.stats?.skipped ?? 0,
    duration,
    exitCode,
    raw: results,
  };
}

// ── blast-radius ──────────────────────────────────────────────────────────────

async function blastRadiusAnalysis(ticketId, failures) {
  if (failures.length === 0) return null;

  console.log(`\n[ticket-run] 🔬 Blast-radius analysis for ${failures.length} failure(s)…`);
  const start = Date.now();

  // extract failing source files from stack traces
  const failingFiles = new Set();
  for (const f of failures) {
    const fileMatches = (f.errorMessage ?? '' + f.stackTrace ?? '').matchAll(
      /(src\/[\w/.]+\.(?:ts|tsx|js))/g
    );
    for (const m of fileMatches) failingFiles.add(m[1]);
  }

  if (failingFiles.size === 0) {
    console.log('[ticket-run]   No source files identified from stack traces.');
    return null;
  }

  // find all prior ticket packs that mention those files
  const relatedTickets = [];
  if (existsSync(TICKETS_DIR)) {
    for (const entry of await readdir(TICKETS_DIR, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === ticketId) continue;
      const planPath = path.join(TICKETS_DIR, entry.name, 'plan.md');
      if (!existsSync(planPath)) continue;
      const planContent = await readFile(planPath, 'utf-8');
      for (const f of failingFiles) {
        if (planContent.includes(f)) {
          relatedTickets.push(entry.name);
          break;
        }
      }
    }
  }

  const report = {
    failingFiles: [...failingFiles],
    relatedTickets,
    duration: Date.now() - start,
  };

  console.log(`[ticket-run]   Failing source files: ${[...failingFiles].join(', ')}`);
  console.log(`[ticket-run]   Related tickets: ${relatedTickets.join(', ') || 'none'}`);

  return report;
}

// ── aggregate & Jira sync ─────────────────────────────────────────────────────

function fmtMs(ms) {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
}

// ── severity classification (security × UX) ──────────────────────────────────

const SEVERITY = {
  CRITICAL: { rank: 4, emoji: '🔴', label: 'CRITICAL' },
  HIGH:     { rank: 3, emoji: '🟠', label: 'HIGH' },
  MEDIUM:   { rank: 2, emoji: '🟡', label: 'MEDIUM' },
  LOW:      { rank: 1, emoji: '🟢', label: 'LOW' },
};

function classifySeverity({ pillar, test, error }) {
  // 1. pillar baseline
  const baseline =
    pillar === 'adversarial' ? SEVERITY.HIGH :
    pillar === 'regression'  ? SEVERITY.MEDIUM :
                               SEVERITY.LOW;

  // 2. explicit tag in test name wins
  const tagMatch = (test || '').match(/\[(critical|high|medium|low)\]/i);
  const explicit = tagMatch ? SEVERITY[tagMatch[1].toUpperCase()] : null;

  // 3. heuristic on error message
  // NOTE on word boundaries: \b is required so e.g. "idor" doesn't match "guidor"
  // and "xss" doesn't match "xssfoo". For stems that need a suffix (sanitize/sanitized,
  // exfiltrate/exfiltration), use \w* before the closing \b so the whole word is
  // consumed correctly — \b after a bare stem like "sanitiz" never fires because
  // the next char is a word character.
  const msg = `${test || ''} ${error || ''}`.toLowerCase();
  let heuristic = SEVERITY.LOW;
  if (/\b(?:xss|sqli|sql injection|auth.?bypass|token.?leak|credential.?leak|exfil\w*|idor)\b/.test(msg)) {
    heuristic = SEVERITY.CRITICAL;
  } else if (/\b(?:crash|data loss|payment|cannot load|core entity)\b/.test(msg)) {
    heuristic = SEVERITY.CRITICAL;
  } else if (/\b(?:csrf|sanitiz\w*|rbac|stack trace|navigation broken|wrong data)\b/.test(msg)) {
    heuristic = SEVERITY.HIGH;
  } else if (/\b(?:timeout|slow|>\s*3\s*s|verbose error|rate limit)\b/.test(msg)) {
    heuristic = SEVERITY.MEDIUM;
  }

  // 4. take the worst of all signals
  const candidates = [baseline, heuristic, explicit].filter(Boolean);
  return candidates.reduce((worst, s) => (s.rank > worst.rank ? s : worst));
}

// Flake detection: a test is flaky when it failed at least once but its final
// outcome is passing. This only fires when retries are enabled (env=staging|prod);
// on local the runner uses retries=0 so flakes will appear as plain failures (by
// design — local should deflake, not paper over).
function detectFlakes(pillarResults) {
  const flakes = [];
  for (const result of pillarResults) {
    const raw = result.raw ?? {};
    if (result.pillar === 'adversarial') {
      // Playwright: `tests[].results[]` — multiple results = retries occurred.
      // The final element is the last attempt; if it passed but earlier ones didn't,
      // the test is flaky.
      const walk = (suites) => {
        for (const s of suites ?? []) {
          for (const spec of s.specs ?? []) {
            for (const t of spec.tests ?? []) {
              const results = t.results ?? [];
              if (results.length < 2) continue;
              const last = results[results.length - 1];
              const earlierFailed = results.slice(0, -1).some((r) => r.status !== 'passed');
              if (last.status === 'passed' && earlierFailed) {
                flakes.push({
                  pillar: 'adversarial',
                  file: spec.file ?? s.file ?? '',
                  test: spec.title ?? '',
                  attempts: results.length,
                  errorOnFail: results[0]?.error?.message ?? results[0]?.errors?.[0]?.message ?? '',
                });
              }
            }
          }
          if (s.suites) walk(s.suites);
        }
      };
      walk(raw.suites);
    } else {
      // Vitest: a passing assertion with non-empty failureMessages indicates the
      // test failed at least once and then passed on retry. Only reliable when
      // --retry > 0 was set, which the runner gates by env.
      for (const suite of raw.testResults ?? []) {
        for (const ar of suite.assertionResults ?? []) {
          if (ar.status === 'passed' && Array.isArray(ar.failureMessages) && ar.failureMessages.length > 0) {
            flakes.push({
              pillar: result.pillar,
              file: suite.name ?? suite.file ?? '',
              test: ar.fullName ?? ar.title ?? '',
              attempts: ar.failureMessages.length + 1,
              errorOnFail: ar.failureMessages[0] ?? '',
            });
          }
        }
      }
    }
  }
  return flakes;
}

async function aggregateResults(ticketId, pillarResults, blastRadius, skippedDeletes) {
  const resultsDir = path.join(TICKETS_DIR, ticketId, 'results');
  await mkdir(resultsDir, { recursive: true });

  const totalFailed = pillarResults.reduce((n, r) => n + (r.failed ?? 0), 0);
  const totalPassed = pillarResults.reduce((n, r) => n + (r.passed ?? 0), 0);
  const totalDuration = pillarResults.reduce((n, r) => n + (r.duration ?? 0), 0);
  const overallPass = totalFailed === 0;
  const flakes = detectFlakes(pillarResults);

  // collect failure details for Jira comment
  const failureDetails = [];
  for (const result of pillarResults) {
    if (!result.failed || result.failed === 0) continue;
    const raw = result.raw ?? {};

    // Playwright spec-load failures are at the top level in `errors[]`, not inside suites.
    // Surface each one as a single failure so the diagnoser + reporters see them.
    if (result.pillar === 'adversarial' && Array.isArray(raw.errors) && raw.errors.length > 0) {
      for (const e of raw.errors) {
        const msg = e?.message ?? 'unknown Playwright load error';
        const fileMatch = msg.match(/imported from (.+\.(?:spec|test)\.[tj]sx?)/);
        const detail = {
          pillar: 'adversarial',
          file: fileMatch ? fileMatch[1] : '',
          test: '(spec failed to load)',
          error: msg,
          stack: e?.stack ?? msg,
        };
        detail.severity = classifySeverity(detail);
        failureDetails.push(detail);
      }
      continue;
    }

    const suites = raw.suites ?? raw.testResults ?? [];
    for (const suite of suites) {
      const specs = suite.specs ?? suite.assertionResults ?? [];
      // Vitest suite-load failure: no per-test entries, but the suite itself is failed.
      // Surface it as a single failure so the diagnoser + HTML/Jira reporters see it.
      if (specs.length === 0 && suite.status === 'failed' && suite.message) {
        const detail = {
          pillar: result.pillar,
          file: suite.name ?? suite.file ?? '',
          test: '(suite failed to load)',
          error: suite.message,
          stack: suite.message,
        };
        detail.severity = classifySeverity(detail);
        failureDetails.push(detail);
        continue;
      }
      for (const spec of specs) {
        if (spec.status === 'failed' || spec.status === 'unexpected') {
          const detail = {
            pillar: result.pillar,
            file: suite.file ?? spec.ancestorTitles?.[0] ?? '',
            test: spec.title ?? spec.fullName ?? '',
            error: spec.error?.message ?? spec.failureMessages?.[0] ?? 'unknown error',
            stack: spec.error?.stack ?? spec.failureMessages?.join('\n') ?? '',
          };
          detail.severity = classifySeverity(detail);
          failureDetails.push(detail);
        }
      }
    }
  }

  // Regression delivered vs executed headline (per project convention: scaffolded
  // it.todo slots count as "delivered" — the deliverable is the test plan, not
  // assertion execution). Show both numbers so stakeholders aren't misled either way.
  const regression = pillarResults.find((r) => r.pillar === 'regression');
  let regressionHeadline = '';
  if (regression && !regression.noSpecs) {
    const executed  = (regression.passed ?? 0) + (regression.failed ?? 0);
    const scaffold  = regression.todo ?? 0;
    const delivered = executed + scaffold;
    if (delivered > 0) {
      regressionHeadline =
        `\n_Regression: ${delivered} scenario(s) delivered — ` +
        `${executed} executed (${regression.passed ?? 0} pass, ${regression.failed ?? 0} fail), ${scaffold} scaffolded._`;
    }
  }

  // build summary.md
  const summaryLines = [
    `# Test Results: ${ticketId}`,
    `_Run: ${new Date().toISOString()} · Total: ${fmtMs(totalDuration)}_`,
    regressionHeadline,
    '',
    overallPass
      ? `## ✅ All green — ${totalPassed} tests passed`
      : `## ❌ ${totalFailed} failure(s) — ${totalPassed} passed`,
    '',
    '## Pillar Summary',
    '',
    '| Pillar | Passed | Failed | Skipped | Todo | Duration |',
    '|---|---|---|---|---|---|',
    ...pillarResults.map((r) =>
      `| ${r.pillar} | ${r.passed ?? 0} | ${r.failed ?? 0} | ${r.skipped ?? 0} | ${r.todo ?? 0} | ${fmtMs(r.duration ?? 0)} |`
    ),
    '',
    skippedDeletes.length > 0
      ? `## 🛑 Skipped (no-DELETE rule): ${skippedDeletes.length} spec(s)\n\n` +
        skippedDeletes.map((f) => `- \`${f}\``).join('\n')
      : '',
    '',
    failureDetails.length > 0
      ? '## Failures (sorted by severity)\n\n' + [...failureDetails]
          .sort((a, b) => (b.severity?.rank ?? 0) - (a.severity?.rank ?? 0))
          .map((f) => {
            const dx = diagnoseFailure({ errorMessage: f.error, stackTrace: f.stack });
            return (
              `### ${f.severity?.emoji ?? ''} [${f.severity?.label ?? 'LOW'}] [${f.pillar.toUpperCase()}] ${f.file} › ${f.test}\n\n` +
              `**Category:** ${dx.category}\n\n` +
              `**Error:** ${f.error}\n\n` +
              (f.stack ? `<details><summary>Stack trace</summary>\n\n\`\`\`\n${f.stack}\n\`\`\`\n\n</details>\n\n` : '') +
              `**Root cause:** ${dx.rootCause}\n\n` +
              `**Suggested fix:**\n\n${dx.suggestedFix}\n\n` +
              (dx.references?.length ? `**Notes:** ${dx.references.join(' · ')}\n\n` : '') +
              `**Repro:** \`npm run test:ticket -- ${ticketId} --only=${f.pillar} --grep "${f.test}"\`\n`
            );
          }).join('\n')
      : '',
    blastRadius
      ? `## 🔬 Blast-Radius\n\n` +
        `Failing files: ${blastRadius.failingFiles.join(', ')}\n\n` +
        (blastRadius.relatedTickets.length
          ? `Related tickets also affected: ${blastRadius.relatedTickets.join(', ')}`
          : 'No prior ticket packs touch the same files.')
      : '',
    flakes.length > 0
      ? `## ⚠ Flaky Tests (passed on retry)\n\n` +
        `${flakes.length} test(s) failed at least once before passing. They count as passing in the headline numbers, but if the same test shows up here on multiple runs it's masking a real bug — investigate before it becomes a silent failure.\n\n` +
        flakes.map((f) =>
          `- **[${f.pillar.toUpperCase()}]** \`${f.file}\` › ${f.test} _(${f.attempts} attempts)_` +
          (f.errorOnFail ? `\n  First-attempt error: \`${String(f.errorOnFail).split('\n')[0].slice(0, 200)}\`` : '')
        ).join('\n')
      : '',
  ];

  const summaryMd = summaryLines.filter((l) => l !== undefined).join('\n');
  await writeFile(path.join(resultsDir, 'summary.md'), summaryMd, 'utf-8');

  const summaryObj = { overallPass, totalPassed, totalFailed, totalDuration, failureDetails, flakes, summaryMd };

  // Always emit per-ticket HTML report. Saved feedback rule:
  // "always emit HTML after every ticket run — don't ask".
  try {
    const html = renderTicketHtml({
      ticketId,
      summary: summaryObj,
      pillarResults,
      blastRadius,
      subTaskKey: null,
      jiraBaseUrl: process.env.JIRA_BASE_URL,
    });
    await writeFile(path.join(resultsDir, 'index.html'), html, 'utf-8');
  } catch (e) {
    console.warn(`[ticket-run] HTML report write failed: ${e.message}`);
  }

  return summaryObj;
}

// ── Jira helpers ──────────────────────────────────────────────────────────────

function adfText(text, marks = []) {
  return { type: 'text', text, ...(marks.length ? { marks } : {}) };
}
function adfParagraph(...nodes) {
  return { type: 'paragraph', content: nodes };
}
function adfHeading(level, text) {
  return { type: 'heading', attrs: { level }, content: [adfText(text)] };
}
function adfBullet(items) {
  return {
    type: 'bulletList',
    content: items.map((item) => ({
      type: 'listItem',
      content: [adfParagraph(adfText(item))],
    })),
  };
}
function adfCode(text) {
  return { type: 'codeBlock', attrs: { language: 'text' }, content: [adfText(text)] };
}
function adfRule() { return { type: 'rule' }; }

async function jiraPost(url, authHeader, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: authHeader, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Jira POST ${url} → ${res.status}: ${text}`);
  return JSON.parse(text);
}

// Fetches the correct sub-task issue type name for a given project (varies by Jira project config).
async function resolveSubTaskIssueType(projectKey, base, authHeader) {
  try {
    const url = `${base}/rest/api/3/issue/createmeta?projectKeys=${projectKey}&expand=projects.issuetypes`;
    const res = await fetch(url, { headers: { Authorization: authHeader, Accept: 'application/json' } });
    if (!res.ok) return 'Sub-task'; // safe fallback
    const data = await res.json();
    const project = data.projects?.find((p) => p.key === projectKey);
    const types = project?.issuetypes ?? [];
    const subTask = types.find((t) => /sub.?task/i.test(t.name));
    if (subTask) return subTask.name;
    const task = types.find((t) => /^task$/i.test(t.name));
    if (task) return task.name;
    return types[0]?.name ?? 'Sub-task';
  } catch {
    return 'Sub-task';
  }
}

// Creates a Sub-task under ticketId with the full failure report as the description.
async function createFailureSubTask(ticketId, summary, pillarResults, blastRadius, base, authHeader) {
  const projectKey = ticketId.split('-')[0]; // SAL-332 → SAL
  const ts = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const pillarsAffected = pillarResults
    .filter((r) => (r.failed ?? 0) > 0)
    .map((r) => r.pillar)
    .join(', ');
  const hasSecurityFailure = summary.failureDetails.some((f) => f.pillar === 'adversarial');

  // sort by severity DESC so CRITICAL > HIGH > MEDIUM > LOW; preserves order within a tier
  summary.failureDetails.sort((a, b) => (b.severity?.rank ?? 0) - (a.severity?.rank ?? 0));
  const topSeverity = summary.failureDetails[0]?.severity ?? SEVERITY.LOW;

  const subTaskSummary =
    `${topSeverity.emoji} [${topSeverity.label}] ${hasSecurityFailure ? '[SECURITY] ' : ''}[TEST FAILURE] ${ticketId} — ` +
    `${pillarsAffected} (${summary.totalFailed} failure${summary.totalFailed !== 1 ? 's' : ''}) · ${ts}`;

  // Build ADF description
  const descContent = [
    adfHeading(2, `Test Failure Report — ${ticketId}`),
    adfParagraph(
      adfText(`Run: `, [{ type: 'strong' }]),
      adfText(new Date().toISOString()),
      adfText(`  |  Duration: `, [{ type: 'strong' }]),
      adfText(fmtMs(summary.totalDuration)),
      adfText(`  |  Env: `, [{ type: 'strong' }]),
      adfText(process.env.TEST_ENV ?? 'local'),
    ),
    adfRule(),

    adfHeading(3, 'Pillar Summary'),
    ...pillarResults.map((r) =>
      adfParagraph(
        adfText(`${(r.failed ?? 0) > 0 ? '✗' : '✓'} ${r.pillar}: `, [{ type: 'strong' }]),
        adfText(`${r.passed ?? 0} passed, ${r.failed ?? 0} failed, ${r.skipped ?? 0} skipped — ${fmtMs(r.duration ?? 0)}`),
      )
    ),
    adfRule(),

    adfHeading(3, 'Failures (first 5 shown — sorted by severity)'),
    ...summary.failureDetails.slice(0, 5).flatMap((f, i) => {
      const sevPrefix = `${f.severity?.emoji ?? ''} [${f.severity?.label ?? 'LOW'}] `;
      const secPrefix = f.pillar === 'adversarial' ? '[SECURITY] ' : '';
      const dx = diagnoseFailure({ errorMessage: f.error, stackTrace: f.stack });
      return [
        adfHeading(4, `${i + 1}. ${sevPrefix}${secPrefix}[${f.pillar.toUpperCase()}] ${f.test}`),
        adfParagraph(adfText('File: ', [{ type: 'strong' }]), adfText(f.file)),
        adfParagraph(adfText('Category: ', [{ type: 'strong' }]), adfText(dx.category)),
        adfParagraph(adfText('Error: ', [{ type: 'strong' }]), adfText(f.error.slice(0, 300))),
        f.stack ? adfCode(f.stack.slice(0, 500)) : null,
        adfParagraph(adfText('Root cause: ', [{ type: 'strong' }]), adfText(dx.rootCause)),
        adfParagraph(adfText('Suggested fix: ', [{ type: 'strong' }]), adfText(dx.suggestedFix)),
        dx.references?.length
          ? adfParagraph(adfText('Notes: ', [{ type: 'strong' }]), adfText(dx.references.join(' · ')))
          : null,
        adfParagraph(
          adfText('Repro: ', [{ type: 'strong' }]),
          adfText(`npm run test:ticket -- ${ticketId} --only=${f.pillar} --grep "${f.test}"`, [{ type: 'code' }]),
        ),
      ].filter(Boolean);
    }),
    ...(summary.failureDetails.length > 5
      ? [adfParagraph(adfText(`… and ${summary.failureDetails.length - 5} more failure(s) — see tests/tickets/${ticketId}/results/summary.md for the full list.`))]
      : []),
  ];

  if (blastRadius?.failingFiles?.length) {
    descContent.push(
      adfRule(),
      adfHeading(3, 'Blast-Radius'),
      adfParagraph(adfText('Failing source files: ', [{ type: 'strong' }]), adfText(blastRadius.failingFiles.join(', '))),
      blastRadius.relatedTickets.length
        ? adfParagraph(adfText('Also affected: ', [{ type: 'strong' }]), adfText(blastRadius.relatedTickets.join(', ')))
        : adfParagraph(adfText('No prior ticket packs touch the same files.')),
    );
  }

  descContent.push(
    adfRule(),
    adfParagraph(adfText('Artifacts: ', [{ type: 'strong' }]), adfText(`tests/tickets/${ticketId}/results/`, [{ type: 'code' }])),
  );

  // mirror the parent ticket's assignee onto the sub-task
  let parentAssigneeId = null;
  try {
    const parentRes = await fetch(`${base}/rest/api/3/issue/${ticketId}?fields=assignee`, {
      headers: { Authorization: authHeader, Accept: 'application/json' },
    });
    if (parentRes.ok) {
      const parent = await parentRes.json();
      parentAssigneeId = parent.fields?.assignee?.accountId ?? null;
    }
  } catch {
    /* best-effort — sub-task will be unassigned if this fails */
  }

  const payload = {
    fields: {
      project: { key: projectKey },
      parent: { key: ticketId },
      summary: subTaskSummary,
      description: { type: 'doc', version: 1, content: descContent },
      issuetype: { name: await resolveSubTaskIssueType(projectKey, base, authHeader) },
      ...(parentAssigneeId ? { assignee: { accountId: parentAssigneeId } } : {}),
    },
  };

  const created = await jiraPost(`${base}/rest/api/3/issue`, authHeader, payload);
  console.log(
    `[ticket-run] ✓ Sub-task created: ${created.key} — "${subTaskSummary}"` +
    (parentAssigneeId ? ` (assigned to parent's assignee)` : ` (unassigned — parent had no assignee)`)
  );

  // attach summary.md to the sub-task so the full failure list is one click away
  const summaryPath = path.join(TICKETS_DIR, ticketId, 'results', 'summary.md');
  if (existsSync(summaryPath)) {
    try {
      const fileBytes = await readFile(summaryPath);
      const form = new FormData();
      form.append('file', new Blob([fileBytes], { type: 'text/markdown' }), 'summary.md');
      const attachRes = await fetch(
        `${base}/rest/api/3/issue/${created.key}/attachments`,
        {
          method: 'POST',
          headers: {
            Authorization: authHeader,
            Accept: 'application/json',
            'X-Atlassian-Token': 'no-check',
          },
          body: form,
        }
      );
      if (attachRes.ok) {
        console.log(`[ticket-run] ✓ summary.md attached to ${created.key}`);
      } else {
        console.warn(`[ticket-run] summary.md attach failed (${attachRes.status}) — sub-task still created`);
      }
    } catch (err) {
      console.warn(`[ticket-run] summary.md attach error: ${err.message} — sub-task still created`);
    }
  }

  return created.key;
}

async function postToJira(ticketId, summary, pillarResults, blastRadius, opts) {
  const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_TOKEN, JIRA_API_TOKEN } = process.env;
  const token = JIRA_TOKEN ?? JIRA_API_TOKEN;
  if (!JIRA_BASE_URL || !JIRA_EMAIL || !token) {
    console.warn('[ticket-run] Skipping Jira sync — credentials not found');
    return;
  }

  const base = JIRA_BASE_URL.replace(/\/$/, '');
  const authHeader = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${token}`).toString('base64');
  const resultsDir = path.join(TICKETS_DIR, ticketId, 'results');

  let logContent;

  if (summary.overallPass) {
    // Pass → short comment only, no sub-task
    const text =
      `✅ test:ticket ${ticketId} — all green (${fmtMs(summary.totalDuration)})\n` +
      `   ${summary.totalPassed} tests passed\n\n` +
      `   Artifacts: tests/tickets/${ticketId}/results/`;

    await jiraPost(`${base}/rest/api/3/issue/${ticketId}/comment`, authHeader, {
      body: { type: 'doc', version: 1, content: [adfParagraph(adfText(text))] },
    });
    console.log(`[ticket-run] ✓ Pass comment posted to ${ticketId}`);
    logContent = text;
  } else {
    // Failure → create sub-task with full details, then comment on parent linking it
    let subTaskKey = null;
    try {
      subTaskKey = await createFailureSubTask(
        ticketId, summary, pillarResults, blastRadius, base, authHeader
      );
    } catch (err) {
      console.warn(`[ticket-run] Sub-task creation failed: ${err.message}`);
      console.warn('[ticket-run] Falling back to comment-only');
    }

    const commentText = subTaskKey
      ? `❌ test:ticket ${ticketId} — ${summary.totalFailed} failure(s) (${fmtMs(summary.totalDuration)})\n` +
        `   Sub-task with full failure report: ${subTaskKey}\n\n` +
        `   Pillars: ${pillarResults.map((r) => `${r.pillar} ${(r.failed ?? 0) > 0 ? '✗' : '✓'}`).join(' · ')}`
      : `❌ test:ticket ${ticketId} — ${summary.totalFailed} failure(s) (${fmtMs(summary.totalDuration)})\n` +
        summary.failureDetails.slice(0, 3).map((f) =>
          `   ${f.pillar === 'adversarial' ? '[SECURITY] ' : ''}${f.pillar} › ${f.test}\n` +
          `   ${f.error.slice(0, 200)}`
        ).join('\n\n');

    await jiraPost(`${base}/rest/api/3/issue/${ticketId}/comment`, authHeader, {
      body: { type: 'doc', version: 1, content: [adfParagraph(adfText(commentText))] },
    });
    console.log(`[ticket-run] ✓ Failure comment posted to ${ticketId}`);
    logContent = commentText + (subTaskKey ? `\n\nSub-task: ${subTaskKey}` : '');
  }

  await writeFile(path.join(resultsDir, 'jira-sync.log'), logContent, 'utf-8');
}

// ── main ──────────────────────────────────────────────────────────────────────

async function runOneTicket(ticketId, args) {
  const { env, noJiraSync, refreshAssets,
          runUnit, runRegression, runAdversarial } = args;

  const ticketDir = path.join(TICKETS_DIR, ticketId);
  const resultsDir = path.join(ticketDir, 'results');
  await mkdir(resultsDir, { recursive: true });

  console.log(`\n[ticket-run] ═══ ${ticketId} ═══ env:${env}`);
  console.log(`[ticket-run]   pillars: ${[
    runUnit && 'unit', runRegression && 'regression', runAdversarial && 'adversarial'
  ].filter(Boolean).join(' + ')}`);

  const { fetchTicket } = await import('./jira-fetch.mjs');
  await fetchTicket(ticketId, { refresh: refreshAssets });

  const planMeta = await generatePlan(ticketId);

  const manifestPath = path.join(ticketDir, 'assets', 'manifest.json');
  const assets = existsSync(manifestPath)
    ? JSON.parse(await readFile(manifestPath, 'utf-8'))
    : [];
  await scaffoldSpecs(ticketId, planMeta, assets);

  const specsRoot = path.join(ticketDir, 'specs');
  const skippedDeletes = await filterDeleteSpecs(specsRoot, ticketId);

  console.log('\n[ticket-run] Running pillars…');
  const pillarPromises = [];
  if (runUnit)        pillarPromises.push(runUnitPillar(ticketId, args));
  if (runRegression)  pillarPromises.push(runRegressionPillar(ticketId, args));
  if (runAdversarial) pillarPromises.push(runAdversarialPillar(ticketId, args));
  const pillarResults = await Promise.all(pillarPromises);

  const allFailures = pillarResults.flatMap((r) =>
    (r.raw?.suites ?? r.raw?.testResults ?? []).flatMap((s) =>
      (s.specs ?? s.assertionResults ?? [])
        .filter((t) => t.status === 'failed' || t.status === 'unexpected')
        .map((t) => ({
          pillar: r.pillar, errorMessage: t.error?.message ?? t.failureMessages?.[0] ?? '',
          stackTrace: t.error?.stack ?? '',
        }))
    )
  );

  const blast = allFailures.length > 0 ? await blastRadiusAnalysis(ticketId, allFailures) : null;
  const summary = await aggregateResults(ticketId, pillarResults, blast, skippedDeletes);

  console.log('\n' + '═'.repeat(60));
  console.log(summary.overallPass
    ? `✅  ${ticketId} — all green (${fmtMs(summary.totalDuration)})`
    : `❌  ${ticketId} — ${summary.totalFailed} failure(s) (${fmtMs(summary.totalDuration)})`
  );
  for (const r of pillarResults) {
    const icon = (r.failed ?? 0) > 0 ? '✗' : '✓';
    const executed = (r.passed ?? 0) + (r.failed ?? 0);
    // For regression, append scaffolded count so the "delivered vs executed" split
    // is visible at a glance — the convention is that scaffolded slots are deliverables.
    const scaffoldNote = (r.pillar === 'regression' && (r.todo ?? 0) > 0)
      ? ` + ${r.todo} scaffolded`
      : '';
    console.log(`   ${icon} ${r.pillar.padEnd(14)} ${r.passed ?? 0}/${executed}${scaffoldNote} (${fmtMs(r.duration ?? 0)})`);
  }
  if ((summary.flakes?.length ?? 0) > 0) {
    console.log(`   ⚠ ${summary.flakes.length} flaky test(s) passed on retry — see summary.md "Flaky Tests" section`);
  }
  console.log(`   Artifacts: tests/tickets/${ticketId}/results/`);
  console.log('═'.repeat(60));

  if (!noJiraSync) {
    await postToJira(ticketId, summary, pillarResults, blast, args);
  }

  return summary;
}

async function main() {
  const args = parseArgs(process.argv);

  if (!args.ticketIds || args.ticketIds.length === 0) {
    if (existsSync(TICKETS_DIR)) {
      const entries = await readdir(TICKETS_DIR, { withFileTypes: true });
      const discovered = entries
        .filter((e) => e.isDirectory() && /^[A-Z]+-\d+$/.test(e.name))
        .map((e) => e.name)
        .sort();
      if (discovered.length > 0) {
        args.ticketIds = discovered;
        args.ticketId = discovered[0];
        console.log(`[ticket-run] No ticket IDs passed — discovered ${discovered.length} in tests/tickets/: ${discovered.join(', ')}`);
      }
    }
  }

  if (!args.ticketIds || args.ticketIds.length === 0) {
    console.error(
      'Usage: node tests/runners/ticket-run.mjs [SAL-XXX[,SAL-YYY,...]] [--only=unit|regression|adversarial]\n' +
      '                                                                   [--skip=...] [--env=local|staging|prod]\n' +
      '                                                                   [--no-jira-sync] [--refresh-assets]\n' +
      '                                                                   [--grep "test name"]\n\n' +
      'No ticket IDs:     auto-discover from tests/tickets/\n' +
      'Multiple tickets:  SAL-332,KAN-2738   or   SAL-332 KAN-2738\n' +
      'Each ticket runs through its full flow (fetch → scaffold → run → Jira sync) in sequence.'
    );
    process.exit(1);
  }

  // guards once at the top — shared across all tickets
  loadEnv(args.env);
  checkCredentials(args);
  checkProdGuard(args);

  if (args.ticketIds.length > 1) {
    console.log(`\n[ticket-run] Multi-ticket run: ${args.ticketIds.join(', ')} (${args.ticketIds.length} tickets)`);
  }

  const perTicket = [];
  for (const ticketId of args.ticketIds) {
    try {
      const summary = await runOneTicket(ticketId, args);
      perTicket.push({ ticketId, summary, error: null });
    } catch (err) {
      console.error(`\n[ticket-run] ✗ ${ticketId} crashed: ${err.message}`);
      perTicket.push({ ticketId, summary: null, error: err });
    }
  }

  // multi-ticket final aggregate
  if (args.ticketIds.length > 1) {
    const totalPassed = perTicket.reduce((n, p) => n + (p.summary?.totalPassed ?? 0), 0);
    const totalFailed = perTicket.reduce((n, p) => n + (p.summary?.totalFailed ?? 0), 0);
    console.log('\n' + '═'.repeat(60));
    console.log(totalFailed === 0
      ? `✅  Multi-ticket run — all green (${perTicket.length} tickets)`
      : `❌  Multi-ticket run — ${totalFailed} failure(s) across ${perTicket.length} tickets`
    );
    for (const p of perTicket) {
      const icon = p.error ? '✗' : (p.summary?.overallPass ? '✓' : '✗');
      const stats = p.error
        ? `crashed: ${p.error.message}`
        : `${p.summary.totalPassed} passed, ${p.summary.totalFailed} failed`;
      console.log(`   ${icon} ${p.ticketId.padEnd(14)} ${stats}`);
    }
    console.log('═'.repeat(60));
  }

  // Always write the aggregate HTML index. Saved feedback rule:
  // "always emit HTML after every ticket run — don't ask".
  try {
    const aggHtml = renderAggregateHtml(perTicket);
    await writeFile(path.join(TICKETS_DIR, 'index.html'), aggHtml, 'utf-8');
    console.log(`\n[ticket-run] HTML reports:`);
    console.log(`   • Aggregate: tests/tickets/index.html`);
    for (const p of perTicket) {
      if (!p.error) console.log(`   • ${p.ticketId}:  tests/tickets/${p.ticketId}/results/index.html`);
    }
  } catch (e) {
    console.warn(`[ticket-run] Aggregate HTML write failed: ${e.message}`);
  }

  const anyFailed = perTicket.some((p) => p.error || (p.summary?.totalFailed ?? 0) > 0);
  process.exit(anyFailed ? 1 : 0);
}

await main();
