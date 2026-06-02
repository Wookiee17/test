// Shared failure-classification rules used by:
//   - tests/e2e/reporters/suggestedFixReporter.ts  (HTML "suggested fixes" report)
//   - tests/runners/ticket-run.mjs                  (Jira sub-task body + summary.md)
//
// Each rule takes a failure ({ errorMessage, stackTrace }) and returns a Diagnosis
// ({ category, rootCause, suggestedFix, references? }). Rules run top to bottom;
// first match wins. Add new rules here so both consumers stay in sync.

const RULES = [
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
    test: f => /Cannot find module/i.test(f.errorMessage),
    diagnose: f => {
      const modMatch = f.errorMessage.match(/Cannot find module ['"]([^'"]+)['"]/);
      const fromMatch = f.errorMessage.match(/imported from ['"]?([^'"\n]+\.(?:spec|test|ts|tsx|js|mjs))/);
      const missing = modMatch ? modMatch[1] : 'a dependency';
      return {
        category: 'Import path broken',
        rootCause:
          `Spec file tried to import \`${missing}\` but Node could not resolve it. Either the file does not exist, the relative-path depth is wrong (common with scaffolded specs), or the package is not installed.`,
        suggestedFix: [
          '1. Check that the imported file actually exists at the resolved path.',
          '2. If the path looks like `../../fixtures/...` from a deeply nested spec, count the directory hops — scaffolded ticket specs commonly need `../../../../fixtures/...` (from `tests/tickets/<TICKET>/specs/<pillar>/spec.ts` back to `tests/fixtures/`).',
          '3. If the import is an npm package, run `npm ls <package>` to confirm it is installed.',
        ].join('\n'),
        references: [
          modMatch ? `Missing: ${modMatch[1]}` : null,
          fromMatch ? `From: ${fromMatch[1]}` : null,
        ].filter(Boolean),
      };
    },
  },
  {
    test: f =>
      /(localStorage|sessionStorage|window|document)\b.*(is not (a function|defined)|undefined)/i.test(f.errorMessage) ||
      /(localStorage|sessionStorage|window|document) is not defined/i.test(f.errorMessage),
    diagnose: f => {
      const apiMatch = f.errorMessage.match(/(localStorage|sessionStorage|window|document)/i);
      const api = apiMatch ? apiMatch[1] : 'browser global';
      return {
        category: 'Missing browser environment (jsdom)',
        rootCause:
          `The spec touches a browser global (\`${api}\`) but Vitest is running in its default Node environment where browser globals do not exist. Tests that exercise auth tokens, IndexedDB, or any DOM API must run in jsdom.`,
        suggestedFix: [
          'Pick one:',
          '1. Per-file directive — add this as the very first line of the spec:',
          '   `// @vitest-environment jsdom`',
          '2. Project-wide — set `environment: "jsdom"` in `vitest.config.ts` under `test:`. Best when most specs need DOM.',
          '3. Per-suite stub — if you only need a fake `localStorage`, mock it in `beforeEach`:',
          '   `vi.stubGlobal("localStorage", { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn(), clear: vi.fn() });`',
          'The repo already lists `jsdom` in devDependencies, so option 1 needs no install.',
        ].join('\n'),
        references: [f.errorMessage.split('\n')[0]],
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

const FALLBACK = {
  category: 'Unclassified',
  rootCause: 'No rule matched this failure pattern.',
  suggestedFix:
    'Open the trace (`npx playwright show-trace <trace.zip>`) to walk the action sequence and final DOM. If this pattern recurs, add a new rule to tests/runners/suggestedFix.mjs so future runs auto-classify it.',
};

export function diagnose(failure) {
  const f = {
    errorMessage: failure?.errorMessage ?? '',
    stackTrace: failure?.stackTrace ?? '',
  };
  for (const rule of RULES) {
    if (rule.test(f)) return rule.diagnose(f);
  }
  return FALLBACK;
}

export { RULES, FALLBACK };
