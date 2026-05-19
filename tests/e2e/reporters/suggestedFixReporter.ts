import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
} from '@playwright/test/reporter';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Failure {
  title: string;
  file: string;
  line?: number;
  errorMessage: string;
  stackTrace: string;
  screenshotPath?: string;
  tracePath?: string;
  durationMs: number;
}

interface Diagnosis {
  category: string;
  rootCause: string;
  suggestedFix: string;
  references?: string[];
}

const RULES: Array<{ test: (f: Failure) => boolean; diagnose: (f: Failure) => Diagnosis }> = [
  {
    test: f =>
      /intercepts pointer events/i.test(f.errorMessage) ||
      /intercepts pointer events/i.test(f.stackTrace),
    diagnose: f => {
      const overlay = f.stackTrace.match(/<div class="([^"]+)"[^>]*>[^<]*intercepts pointer events/);
      return {
        category: 'Modal intercepts click',
        rootCause:
          'A modal/overlay element is layered above the target and absorbing the click. Most often a session-expired dialog, an in-app announcement, or an onboarding overlay that was not dismissed before the test action.',
        suggestedFix: [
          'Before the click, dismiss or wait out the overlay:',
          '• `await page.locator(\'[role="dialog"] button[aria-label="Close"]\').click({ trial: true }).catch(() => {})`',
          '• `await page.locator(\'.fixed.inset-0\').waitFor({ state: \'detached\', timeout: 5000 }).catch(() => {})`',
          'If the overlay legitimately blocks this role every run, use `click({ force: true })` as a last resort and file a bug — the overlay belongs in production triage, not in the test.',
        ].join('\n'),
        references: overlay ? [`Overlay class: ${overlay[1]}`] : undefined,
      };
    },
  },
  {
    test: f =>
      /waiting for locator\('a\[href\^="\/d\/"\]'\)/i.test(f.stackTrace) ||
      /waiting for locator\('a\[href\^="\/d\/"\]'\)/i.test(f.errorMessage),
    diagnose: () => ({
      category: 'Deals list never rendered',
      rootCause:
        'The `/d/` page mounted its skeleton/"Loading deals…" state but the deals listing never resolved within 15s. Either the deals API on staging stalled, the test account has zero deals, or a query-param mismatch returned an empty list.',
      suggestedFix: [
        '1. Wait on the network response, not just the DOM:',
        "   `await page.waitForResponse(r => r.url().includes('/deal') && r.status() === 200, { timeout: 30000 });`",
        '2. Raise the locator timeout for staging-bound list waits to 30–45s.',
        '3. If the account has no deals on staging, switch to a seeded test fixture account or seed one in `beforeAll`.',
      ].join('\n'),
    }),
  },
  {
    test: f => /Test timeout of \d+ms exceeded/i.test(f.errorMessage),
    diagnose: () => ({
      category: 'Test timeout (60s)',
      rootCause:
        'The whole test exceeded the 60s timeout. Usually one action got stuck retrying — a click that keeps missing because of an overlay, an unresolved network call, or an event that never fired.',
      suggestedFix: [
        'Open the trace and scroll the "Call log" panel to find the action that consumed the budget.',
        '• If you see repeated "intercepts pointer events" — see "Modal intercepts click".',
        '• If you see a `waitForLoadState(\'networkidle\')` hanging — switch to a precise `waitForResponse` against the API the page actually needs.',
        '• If the timeout is on the very first action — auth state may be valid but the route is gated; assert the route loaded before acting.',
      ].join('\n'),
    }),
  },
  {
    test: f => /element\(s\) not found/i.test(f.errorMessage),
    diagnose: f => {
      const loc = f.errorMessage.match(/Locator:\s*(.+)/);
      return {
        category: 'Locator not found',
        rootCause:
          'The expected element never appeared. Either the selector drifted after a refactor (renamed/removed `data-testid`), the precondition did not happen (route not loaded, data missing), or the feature is role-gated and not rendered for this account.',
        suggestedFix: [
          '1. Open the failure screenshot and inspect the DOM — selectors often drift after refactors.',
          '2. If the test depends on text/class selectors, add a `data-testid` to the production component instead.',
          '3. If the feature is role-gated, assert the precondition (e.g. permission, feature flag) before the locator wait so the failure mode is obvious.',
        ].join('\n'),
        references: loc ? [`Locator: ${loc[1].slice(0, 160)}`] : undefined,
      };
    },
  },
  {
    test: f => /ReferenceError|TypeError|SyntaxError/i.test(f.errorMessage),
    diagnose: f => ({
      category: 'Spec-file error',
      rootCause:
        'The spec failed to parse or execute its top-level code. This is a bug in the test file itself, not in the application.',
      suggestedFix: [
        'Read the first stack frame — it points at the offending line in the spec.',
        'Common cause in this repo: using `__dirname` directly in an ESM spec file. Add the shim:',
        "  `import { fileURLToPath } from 'url';`",
        "  `const __filename = fileURLToPath(import.meta.url);`",
        "  `const __dirname = path.dirname(__filename);`",
      ].join('\n'),
      references: [f.errorMessage.split('\n')[0]],
    }),
  },
];

const FALLBACK: Diagnosis = {
  category: 'Unclassified',
  rootCause: 'No rule matched this failure pattern.',
  suggestedFix:
    'Open the trace (`npx playwright show-trace <trace.zip>`) to walk the action sequence and final DOM. If this pattern recurs, add a new rule to tests/e2e/reporters/suggestedFixReporter.ts so future runs auto-classify it.',
};

function diagnose(failure: Failure): Diagnosis {
  for (const rule of RULES) {
    if (rule.test(failure)) return rule.diagnose(failure);
  }
  return FALLBACK;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nl2br(s: string): string {
  return escapeHtml(s).replace(/\n/g, '<br>');
}

function relFromReports(p: string | undefined, reportsDir: string): string | undefined {
  if (!p) return undefined;
  return path.relative(reportsDir, p).replace(/\\/g, '/');
}

function renderCard(failure: Failure, dx: Diagnosis, index: number, reportsDir: string): string {
  const errorExcerpt = failure.errorMessage.split('\n').slice(0, 6).join('\n');
  const screenshot = relFromReports(failure.screenshotPath, reportsDir);
  const trace = relFromReports(failure.tracePath, reportsDir);

  return `
  <article class="card">
    <header class="card-head">
      <span class="num">#${index + 1}</span>
      <h2 class="title">${escapeHtml(failure.title)}</h2>
      <span class="badge">${escapeHtml(dx.category)}</span>
    </header>

    <div class="meta">
      <code>${escapeHtml(failure.file)}${failure.line ? `:${failure.line}` : ''}</code>
      <span class="dur">${(failure.durationMs / 1000).toFixed(1)}s</span>
    </div>

    <details class="error">
      <summary>Error excerpt</summary>
      <pre>${escapeHtml(errorExcerpt)}</pre>
    </details>

    <section class="panel root">
      <h3>Root cause</h3>
      <p>${nl2br(dx.rootCause)}</p>
    </section>

    <section class="panel fix">
      <h3>Suggested fix</h3>
      <p>${nl2br(dx.suggestedFix)}</p>
    </section>

    ${
      dx.references && dx.references.length
        ? `<section class="refs"><strong>Notes:</strong><ul>${dx.references
            .map(r => `<li><code>${escapeHtml(r)}</code></li>`)
            .join('')}</ul></section>`
        : ''
    }

    <footer class="links">
      ${screenshot ? `<a href="${screenshot}" target="_blank">screenshot</a>` : ''}
      ${trace ? `<a href="${trace}" target="_blank">trace.zip</a>` : ''}
      <a href="index.html" target="_blank">full HTML report</a>
    </footer>
  </article>`;
}

function renderHtml(
  failures: Failure[],
  result: FullResult,
  totals: { passed: number; failed: number; skipped: number },
  reportsDir: string
): string {
  const cards = failures.map((f, i) => renderCard(f, diagnose(f), i, reportsDir)).join('\n');
  const ts = new Date().toISOString();

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>E2E suggested fixes</title>
<style>
  :root {
    --bg: #0e1116;
    --panel: #161b22;
    --panel-2: #1f242c;
    --border: #30363d;
    --text: #e6edf3;
    --muted: #8b949e;
    --accent: #58a6ff;
    --bad: #f85149;
    --good: #3fb950;
    --warn: #d29922;
    --fix-border: #2ea043;
    --root-border: #c93c37;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, "Segoe UI", system-ui, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.5;
    font-size: 14px;
  }
  header.top {
    padding: 20px 28px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: baseline;
    gap: 18px;
    flex-wrap: wrap;
  }
  header.top h1 { margin: 0; font-size: 18px; }
  header.top .stats { color: var(--muted); font-size: 13px; }
  header.top .stats b.bad { color: var(--bad); }
  header.top .stats b.good { color: var(--good); }
  header.top .stats b.warn { color: var(--warn); }
  header.top .ts { color: var(--muted); font-size: 12px; margin-left: auto; }

  main {
    max-width: 1080px;
    margin: 0 auto;
    padding: 24px 28px 60px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .empty {
    text-align: center;
    color: var(--muted);
    padding: 80px 0;
  }
  .empty b { color: var(--good); font-size: 18px; display: block; margin-bottom: 8px; }

  article.card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
  }
  .card-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    background: var(--panel-2);
    border-bottom: 1px solid var(--border);
  }
  .card-head .num {
    color: var(--muted);
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
    font-size: 12px;
  }
  .card-head .title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    flex: 1;
    min-width: 0;
  }
  .card-head .badge {
    background: var(--bad);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .meta {
    padding: 10px 18px;
    color: var(--muted);
    font-size: 12px;
    display: flex;
    gap: 14px;
    border-bottom: 1px solid var(--border);
  }
  .meta code {
    background: rgba(110,118,129,0.15);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 12px;
  }
  .meta .dur { margin-left: auto; }

  details.error { border-bottom: 1px solid var(--border); }
  details.error summary {
    padding: 10px 18px;
    cursor: pointer;
    color: var(--muted);
    font-size: 12px;
    user-select: none;
  }
  details.error[open] summary { color: var(--text); }
  details.error pre {
    margin: 0;
    padding: 12px 18px 16px;
    background: #0a0d12;
    overflow-x: auto;
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
    font-size: 12px;
    color: #ffa198;
    white-space: pre-wrap;
  }

  section.panel {
    padding: 14px 18px;
    border-bottom: 1px solid var(--border);
  }
  section.panel h3 {
    margin: 0 0 6px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--muted);
  }
  section.panel p { margin: 0; font-size: 13.5px; }
  section.panel.root {
    background: linear-gradient(0deg, transparent, rgba(201,60,55,0.06));
    border-left: 3px solid var(--root-border);
  }
  section.panel.fix {
    background: linear-gradient(0deg, transparent, rgba(46,160,67,0.07));
    border-left: 3px solid var(--fix-border);
  }
  section.refs {
    padding: 12px 18px;
    background: var(--panel-2);
    border-bottom: 1px solid var(--border);
    font-size: 12px;
    color: var(--muted);
  }
  section.refs ul { margin: 4px 0 0; padding-left: 18px; }
  section.refs code {
    background: rgba(110,118,129,0.2);
    padding: 1px 5px;
    border-radius: 3px;
    color: var(--text);
  }
  footer.links {
    padding: 12px 18px;
    display: flex;
    gap: 16px;
    font-size: 13px;
  }
  footer.links a { color: var(--accent); text-decoration: none; }
  footer.links a:hover { text-decoration: underline; }
</style>
</head>
<body>
<header class="top">
  <h1>E2E suggested fixes</h1>
  <span class="stats">
    <b class="good">${totals.passed} passed</b> ·
    <b class="bad">${totals.failed} failed</b> ·
    <b class="warn">${totals.skipped} skipped</b>
  </span>
  <span class="ts">run ${escapeHtml(ts)} · status ${escapeHtml(result.status)}</span>
</header>
<main>
  ${
    failures.length === 0
      ? `<div class="empty"><b>No failures to diagnose.</b>Open <a href="index.html">the full HTML report</a> for the pass list.</div>`
      : cards
  }
</main>
</body>
</html>`;
}

class SuggestedFixReporter implements Reporter {
  private failures: Failure[] = [];
  private passed = 0;
  private skipped = 0;

  onTestEnd(test: TestCase, result: TestResult): void {
    if (result.status === 'passed') {
      this.passed++;
      return;
    }
    if (result.status === 'skipped') {
      this.skipped++;
      return;
    }
    if (result.status !== 'failed' && result.status !== 'timedOut') return;

    const err = result.errors?.[0];
    const screenshot = result.attachments?.find(a => a.name === 'screenshot');
    const trace = result.attachments?.find(a => a.name === 'trace');

    this.failures.push({
      title: test.titlePath().slice(1).filter(Boolean).join(' › '),
      file: path.relative(process.cwd(), test.location?.file ?? ''),
      line: test.location?.line,
      errorMessage: err?.message ?? 'Unknown error',
      stackTrace: err?.stack ?? '',
      screenshotPath: screenshot?.path,
      tracePath: trace?.path,
      durationMs: result.duration,
    });
  }

  async onEnd(result: FullResult): Promise<void> {
    try {
      const reportsDir = path.resolve(process.cwd(), 'tests/e2e/reports');
      fs.mkdirSync(reportsDir, { recursive: true });
      const html = renderHtml(
        this.failures,
        result,
        {
          passed: this.passed,
          failed: this.failures.length,
          skipped: this.skipped,
        },
        reportsDir
      );
      const outPath = path.join(reportsDir, 'suggested-fixes.html');
      fs.writeFileSync(outPath, html, 'utf-8');
      console.log(
        `\n[SuggestedFix] Wrote ${this.failures.length} diagnoses → ${path.relative(process.cwd(), outPath)}`
      );
    } catch (e) {
      console.warn('[SuggestedFix] Failed to write report:', (e as Error).message);
    }
  }
}

export default SuggestedFixReporter;
