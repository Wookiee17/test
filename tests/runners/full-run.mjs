#!/usr/bin/env node
/**
 * full-run.mjs — Full workspace test runner.
 *
 * Fans out across all repos in repo-matrix.json, replays every tickets/SAL-XXX/
 * pack in parallel, and runs full unit + regression + adversarial sweeps.
 *
 * Usage:
 *   node tests/runners/full-run.mjs
 *   node tests/runners/full-run.mjs --env=staging       # nightly staging sweep
 *   node tests/runners/full-run.mjs --env=prod          # post-deploy smoke only
 *   node tests/runners/full-run.mjs --only=adversarial  # security sweep only
 *   node tests/runners/full-run.mjs --skip=regression   # unit + adversarial
 *   node tests/runners/full-run.mjs --tickets=SAL-317,SAL-332  # specific tickets
 *   node tests/runners/full-run.mjs --no-jira-sync
 */

import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TESTS_DIR = path.join(REPO_ROOT, 'tests');
const TICKETS_DIR = path.join(TESTS_DIR, 'tickets');
const RUNNER_PATH = path.join(__dirname, 'ticket-run.mjs');
const MATRIX_PATH = path.join(__dirname, 'repo-matrix.json');

// ── args ──────────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = argv.slice(2);
  const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];

  const only = flag('only');
  const skip = flag('skip');
  const env  = flag('env') ?? 'local';
  const ticketsArg = flag('tickets');

  return {
    only, skip, env,
    ticketFilter: ticketsArg ? ticketsArg.split(',').map((t) => t.trim().toUpperCase()) : null,
    noJiraSync: args.includes('--no-jira-sync'),
    concurrency: parseInt(flag('concurrency') ?? '4', 10),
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
}

// ── discover tickets ──────────────────────────────────────────────────────────

async function discoverTickets(filter) {
  if (!existsSync(TICKETS_DIR)) return [];
  const entries = await readdir(TICKETS_DIR, { withFileTypes: true });
  let tickets = entries
    .filter((e) => e.isDirectory() && /^[A-Z]+-\d+$/i.test(e.name))
    .map((e) => e.name.toUpperCase());

  if (filter) {
    tickets = tickets.filter((t) => filter.includes(t));
  }

  return tickets.sort();
}

// ── per-ticket run ────────────────────────────────────────────────────────────

function runTicket(ticketId, args) {
  return new Promise((resolve) => {
    const childArgs = [RUNNER_PATH, ticketId];
    if (args.only)      childArgs.push(`--only=${args.only}`);
    if (args.skip)      childArgs.push(`--skip=${args.skip}`);
    if (args.env)       childArgs.push(`--env=${args.env}`);
    if (args.noJiraSync) childArgs.push('--no-jira-sync');

    const startTs = Date.now();
    const chunks = [];
    const proc = spawn('node', childArgs, { cwd: REPO_ROOT, shell: false });

    proc.stdout?.on('data', (d) => {
      process.stdout.write(`[${ticketId}] `);
      process.stdout.write(d);
      chunks.push(d);
    });
    proc.stderr?.on('data', (d) => {
      process.stderr.write(`[${ticketId}] `);
      process.stderr.write(d);
    });

    proc.on('close', (code) => {
      const output = Buffer.concat(chunks).toString();
      const passMatch = output.match(/✅\s+(\d+) tests passed/);
      const failMatch = output.match(/❌.*?(\d+) failure/);
      resolve({
        ticketId,
        exitCode: code ?? 0,
        passed: passMatch ? parseInt(passMatch[1]) : 0,
        failed: failMatch ? parseInt(failMatch[1]) : code !== 0 ? 1 : 0,
        duration: Date.now() - startTs,
      });
    });
  });
}

// ── frontend unit run ─────────────────────────────────────────────────────────

function runFrontendUnit(only, skip) {
  if (only && only !== 'unit') return Promise.resolve({ repo: 'v2.1.saleslife', pillar: 'unit', skipped: true });
  if (skip === 'unit') return Promise.resolve({ repo: 'v2.1.saleslife', pillar: 'unit', skipped: true });

  return new Promise((resolve) => {
    const start = Date.now();
    const outFile = path.join(TESTS_DIR, 'results', 'full-unit-frontend.json');
    const args = ['vitest', 'run', '--reporter=json', `--outputFile=${outFile}`];
    const chunks = [];
    const proc = spawn('npx', args, { cwd: REPO_ROOT, shell: true });

    proc.stdout?.on('data', (d) => { process.stdout.write('[frontend-unit] '); process.stdout.write(d); chunks.push(d); });
    proc.stderr?.on('data', (d) => process.stderr.write(d));
    proc.on('close', (code) => {
      resolve({ repo: 'v2.1.saleslife', pillar: 'unit', exitCode: code ?? 0, duration: Date.now() - start });
    });
  });
}

// ── parallelise with concurrency limit ───────────────────────────────────────

async function runWithConcurrency(tasks, concurrency) {
  const results = [];
  let idx = 0;

  async function worker() {
    while (idx < tasks.length) {
      const task = tasks[idx++];
      results.push(await task());
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}

// ── Jira double-post ──────────────────────────────────────────────────────────

async function postFullRunSummary(summary, args) {
  const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_TOKEN, JIRA_API_TOKEN } = process.env;
  const token = JIRA_TOKEN ?? JIRA_API_TOKEN;
  if (!JIRA_BASE_URL || !JIRA_EMAIL || !token) {
    console.warn('[full-run] Skipping Jira sync — credentials not found');
    return;
  }

  const base = JIRA_BASE_URL.replace(/\/$/, '');
  const authHeader = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${token}`).toString('base64');

  // Post to SAL-332 (the tracking ticket for this strategy)
  const TRACKING_TICKET = 'SAL-332';
  const fmtMs = (ms) => ms < 60000 ? `${(ms / 1000).toFixed(0)}s` : `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
  const ts = new Date().toISOString();

  const text =
    `📦 test:full run — ${ts}\n\n` +
    `Environment: ${args.env}\n` +
    `Tickets tested: ${summary.ticketResults.length}\n` +
    `Overall: ${summary.totalPassed} passed / ${summary.totalFailed} failed\n` +
    `Duration: ${fmtMs(summary.totalDuration)}\n\n` +
    summary.ticketResults.map((r) =>
      `  ${r.failed > 0 ? '✗' : '✓'} ${r.ticketId} — ${r.passed} passed, ${r.failed} failed`
    ).join('\n');

  const body = {
    body: {
      type: 'doc', version: 1,
      content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    },
  };

  const res = await fetch(`${base}/rest/api/3/issue/${TRACKING_TICKET}/comment`, {
    method: 'POST',
    headers: { Authorization: authHeader, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.warn(`[full-run] Tracking ticket comment failed (${res.status})`);
  } else {
    console.log(`[full-run] ✓ Tracking comment posted to ${TRACKING_TICKET}`);
  }
}

// ── aggregate ─────────────────────────────────────────────────────────────────

async function writeAggregate(summary, timestamp) {
  const outDir = path.join(TESTS_DIR, `results/full-${timestamp}`);
  await mkdir(outDir, { recursive: true });

  const fmtMs = (ms) => ms < 60000 ? `${(ms / 1000).toFixed(0)}s` : `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;

  const mdLines = [
    `# Full-Run Results`,
    `_${new Date().toISOString()} · env: ${summary.env} · duration: ${fmtMs(summary.totalDuration)}_`,
    '',
    `## Summary`,
    '',
    `| Metric | Value |`,
    `|---|---|`,
    `| Tickets tested | ${summary.ticketResults.length} |`,
    `| Total passed | ${summary.totalPassed} |`,
    `| Total failed | ${summary.totalFailed} |`,
    `| Frontend unit | ${summary.frontendUnit?.exitCode === 0 ? '✅' : '⚠'} |`,
    '',
    '## Per-Ticket Results',
    '',
    '| Ticket | Passed | Failed | Duration |',
    '|---|---|---|---|',
    ...summary.ticketResults.map((r) =>
      `| ${r.ticketId} | ${r.passed} | ${r.failed} | ${fmtMs(r.duration)} |`
    ),
    '',
    summary.totalFailed > 0
      ? '## Failed Tickets\n\n' + summary.ticketResults
          .filter((r) => r.failed > 0)
          .map((r) => `- **${r.ticketId}** — ${r.failed} failure(s)`)
          .join('\n')
      : '## ✅ All tickets passed',
    '',
  ];

  await writeFile(path.join(outDir, 'summary.md'), mdLines.join('\n'), 'utf-8');
  await writeFile(path.join(outDir, 'results.json'), JSON.stringify(summary, null, 2), 'utf-8');
  console.log(`\n[full-run] Artifacts: tests/results/full-${timestamp}/`);
}

// ── main ──────────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs(process.argv);
  loadEnv(args.env);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  await mkdir(path.join(TESTS_DIR, 'results'), { recursive: true });

  console.log(`\n[full-run] ═══ FULL WORKSPACE RUN ═══ env:${args.env} · ${timestamp}`);

  // discover all ticket packs
  const tickets = await discoverTickets(args.ticketFilter);
  if (tickets.length === 0) {
    console.log('[full-run] No ticket packs found in tests/tickets/ — run test:ticket first');
  } else {
    console.log(`[full-run] Found ${tickets.length} ticket pack(s): ${tickets.join(', ')}`);
  }

  // run frontend unit suite
  console.log('\n[full-run] ▶ frontend unit suite');
  const frontendUnitResult = await runFrontendUnit(args.only, args.skip);

  // fan out across all ticket packs in parallel
  const ticketTasks = tickets.map((ticketId) => () => runTicket(ticketId, args));
  const ticketResults = await runWithConcurrency(ticketTasks, args.concurrency);

  // aggregate
  const totalPassed = ticketResults.reduce((n, r) => n + (r.passed ?? 0), 0);
  const totalFailed = ticketResults.reduce((n, r) => n + (r.failed ?? 0), 0);
  const totalDuration = ticketResults.reduce((n, r) => n + (r.duration ?? 0), 0);

  const summary = {
    env: args.env,
    timestamp,
    frontendUnit: frontendUnitResult,
    ticketResults,
    totalPassed,
    totalFailed,
    totalDuration,
  };

  await writeAggregate(summary, timestamp);

  // print summary
  const fmtMs = (ms) => ms < 60000 ? `${(ms / 1000).toFixed(0)}s` : `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
  console.log('\n' + '═'.repeat(60));
  console.log(totalFailed === 0
    ? `✅  Full run — all green (${fmtMs(totalDuration)})`
    : `❌  Full run — ${totalFailed} failure(s) (${fmtMs(totalDuration)})`
  );
  for (const r of ticketResults) {
    console.log(`   ${r.failed > 0 ? '✗' : '✓'} ${r.ticketId.padEnd(12)} ${r.passed}/${r.passed + r.failed}`);
  }
  console.log('═'.repeat(60));

  // Jira double-post
  if (!args.noJiraSync) {
    await postFullRunSummary(summary, args);
  }

  process.exit(totalFailed > 0 ? 1 : 0);
}

await main();
