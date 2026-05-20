// Generates HTML reports for ticket runs.
//
// - renderTicketHtml: one self-contained page per ticket showing all 3 pillars +
//                     suggested-fix diagnoses per failure.
//                     Written to tests/tickets/<TICKET>/results/index.html.
//
// - renderAggregateHtml: one index page summarising every ticket in a multi-ticket
//                        run. Written to tests/tickets/index.html.
//
// User feedback: emit these unconditionally on every ticket-run.

import { diagnose } from './suggestedFix.mjs';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nl2br(s) {
  return esc(s).replace(/\n/g, '<br>');
}

function fmtMs(ms) {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
}

const STYLES = `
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
  a { color: var(--accent); text-decoration: none; }
  a:hover { text-decoration: underline; }
  code { background: rgba(110,118,129,0.2); padding: 1px 5px; border-radius: 3px; font-size: 12.5px; }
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
  header.top .badge {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    color: #fff;
  }
  header.top .badge.bad { background: var(--bad); }
  header.top .badge.good { background: var(--good); }
  main { max-width: 1080px; margin: 0 auto; padding: 24px 28px 60px; }
  section.pillars {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 24px;
  }
  .pillar-card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-left: 3px solid var(--muted);
    border-radius: 6px;
    padding: 14px 16px;
  }
  .pillar-card.fail { border-left-color: var(--bad); }
  .pillar-card.pass { border-left-color: var(--good); }
  .pillar-card h3 { margin: 0 0 6px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.4px; color: var(--muted); }
  .pillar-card .totals { font-size: 20px; font-weight: 600; }
  .pillar-card .totals .pass { color: var(--good); }
  .pillar-card .totals .fail { color: var(--bad); }
  .pillar-card .totals .skip { color: var(--warn); }
  .pillar-card .dur { font-size: 11px; color: var(--muted); margin-top: 4px; }
  h2.section-h { font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--muted); margin: 32px 0 14px; }
  article.failure-card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 14px;
  }
  .fc-head {
    display: flex; align-items: center; gap: 10px;
    padding: 12px 16px;
    background: var(--panel-2);
    border-bottom: 1px solid var(--border);
  }
  .fc-head .num { color: var(--muted); font-family: ui-monospace, monospace; font-size: 12px; }
  .fc-head h4 { margin: 0; font-size: 13.5px; font-weight: 600; flex: 1; min-width: 0; }
  .fc-head .pillar-pill { font-size: 10px; text-transform: uppercase; font-weight: 700; padding: 3px 8px; border-radius: 3px; background: var(--panel); color: var(--muted); border: 1px solid var(--border); }
  .fc-head .pillar-pill.unit { color: #79c0ff; border-color: #1f6feb; }
  .fc-head .pillar-pill.regression { color: #d2a8ff; border-color: #8957e5; }
  .fc-head .pillar-pill.adversarial { color: #ffa657; border-color: #bd561d; }
  .fc-head .badge {
    font-size: 11px; font-weight: 600;
    padding: 3px 9px; border-radius: 999px;
    color: #fff; background: var(--bad);
  }
  .fc-meta { padding: 9px 16px; color: var(--muted); font-size: 12px; border-bottom: 1px solid var(--border); }
  details.fc-err { border-bottom: 1px solid var(--border); }
  details.fc-err summary { padding: 9px 16px; cursor: pointer; color: var(--muted); font-size: 12px; user-select: none; }
  details.fc-err[open] summary { color: var(--text); }
  details.fc-err pre { margin: 0; padding: 10px 16px 14px; background: #0a0d12; overflow-x: auto; font-family: ui-monospace, monospace; font-size: 12px; color: #ffa198; white-space: pre-wrap; }
  section.fc-panel { padding: 13px 16px; border-bottom: 1px solid var(--border); }
  section.fc-panel h5 { margin: 0 0 5px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--muted); }
  section.fc-panel p { margin: 0; font-size: 13.5px; }
  section.fc-panel.root { background: linear-gradient(0deg, transparent, rgba(201,60,55,0.06)); border-left: 3px solid var(--root-border); }
  section.fc-panel.fix  { background: linear-gradient(0deg, transparent, rgba(46,160,67,0.07)); border-left: 3px solid var(--fix-border); }
  section.fc-refs { padding: 10px 16px; background: var(--panel-2); border-bottom: 1px solid var(--border); font-size: 12px; color: var(--muted); }
  section.fc-refs ul { margin: 4px 0 0; padding-left: 18px; }
  footer.fc-foot { padding: 11px 16px; display: flex; gap: 14px; font-size: 12.5px; flex-wrap: wrap; }
  .empty { text-align: center; color: var(--muted); padding: 60px 0; }
  .empty b { color: var(--good); font-size: 18px; display: block; margin-bottom: 6px; }
  table.ticket-table { width: 100%; border-collapse: collapse; }
  table.ticket-table th, table.ticket-table td {
    padding: 10px 12px; text-align: left;
    border-bottom: 1px solid var(--border);
    font-size: 13px;
  }
  table.ticket-table th { color: var(--muted); font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; font-weight: 600; }
  table.ticket-table td.totals { font-family: ui-monospace, monospace; font-size: 12px; }
  table.ticket-table tr.fail td:first-child { border-left: 3px solid var(--bad); }
  table.ticket-table tr.pass td:first-child { border-left: 3px solid var(--good); }
</style>`;

function renderPillarCards(pillarResults) {
  const order = ['unit', 'regression', 'adversarial'];
  return order
    .map(name => {
      const r = pillarResults.find(p => p.pillar === name) ?? { passed: 0, failed: 0, skipped: 0, todo: 0, duration: 0, noSpecs: true };
      const cls = (r.failed ?? 0) > 0 ? 'fail' : 'pass';
      // Regression-only headline: deliverable count = passed + failed + scaffolded.
      // We show executed (passed/failed) as the primary number but call out scaffolded
      // separately so reviewers see both axes per the project's reporting convention.
      const isRegression = name === 'regression';
      const scaffold = r.todo ?? 0;
      const executed = (r.passed ?? 0) + (r.failed ?? 0);
      const delivered = executed + scaffold;
      const deliveredLine = isRegression && delivered > 0
        ? `<div style="font-size: 11px; color: var(--muted); margin-top: 2px;">${delivered} delivered · ${executed} executed · ${scaffold} scaffolded</div>`
        : '';
      return `<div class="pillar-card ${cls}">
        <h3>${esc(name)}</h3>
        <div class="totals">
          <span class="pass">${r.passed ?? 0}</span>
          <span style="color: var(--muted)"> / </span>
          <span class="fail">${r.failed ?? 0}</span>
          ${(r.skipped ?? 0) > 0 ? `<span style="color: var(--muted)"> / </span><span class="skip">${r.skipped}</span>` : ''}
          ${!isRegression && scaffold > 0 ? `<span style="color: var(--muted)"> / </span><span style="color: var(--muted)">${scaffold} todo</span>` : ''}
        </div>
        ${deliveredLine}
        <div class="dur">${r.noSpecs ? 'no specs' : `${fmtMs(r.duration ?? 0)}${r.blockedByProdGuard ? ' · prod-blocked' : ''}`}</div>
      </div>`;
    })
    .join('');
}

function renderFailureCard(f, index) {
  const dx = diagnose({ errorMessage: f.error ?? '', stackTrace: f.stack ?? '' });
  const errorExcerpt = String(f.error ?? '').split('\n').slice(0, 6).join('\n');
  return `
  <article class="failure-card">
    <header class="fc-head">
      <span class="num">#${index + 1}</span>
      <span class="pillar-pill ${esc(f.pillar)}">${esc(f.pillar)}</span>
      <h4>${esc(f.test)}</h4>
      <span class="badge">${esc(dx.category)}</span>
    </header>
    <div class="fc-meta">
      <code>${esc(f.file)}</code>
      ${f.severity ? ` · <code>${esc(f.severity.emoji)} ${esc(f.severity.label)}</code>` : ''}
    </div>
    <details class="fc-err">
      <summary>Error excerpt</summary>
      <pre>${esc(errorExcerpt)}</pre>
    </details>
    <section class="fc-panel root">
      <h5>Root cause</h5>
      <p>${nl2br(dx.rootCause)}</p>
    </section>
    <section class="fc-panel fix">
      <h5>Suggested fix</h5>
      <p>${nl2br(dx.suggestedFix)}</p>
    </section>
    ${dx.references?.length
      ? `<section class="fc-refs"><strong>Notes:</strong><ul>${dx.references.map(r => `<li><code>${esc(r)}</code></li>`).join('')}</ul></section>`
      : ''}
  </article>`;
}

export function renderTicketHtml({ ticketId, summary, pillarResults, blastRadius, subTaskKey, jiraBaseUrl }) {
  const failureCards = (summary.failureDetails ?? [])
    .slice()
    .sort((a, b) => (b.severity?.rank ?? 0) - (a.severity?.rank ?? 0))
    .map((f, i) => renderFailureCard(f, i))
    .join('\n');

  const ts = new Date().toISOString();
  const overall = summary.overallPass ? 'good' : 'bad';
  const overallLabel = summary.overallPass ? 'ALL GREEN' : `${summary.totalFailed} FAILED`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Test report — ${esc(ticketId)}</title>
${STYLES}
</head>
<body>
<header class="top">
  <h1>${esc(ticketId)}</h1>
  <span class="badge ${overall}">${esc(overallLabel)}</span>
  <span class="stats">
    <b class="good">${summary.totalPassed} passed</b> ·
    <b class="bad">${summary.totalFailed} failed</b> ·
    <b>${fmtMs(summary.totalDuration)}</b>
  </span>
  <span class="ts">${esc(ts)}</span>
</header>
<main>
  <section class="pillars">${renderPillarCards(pillarResults)}</section>

  ${blastRadius?.failingFiles?.length
    ? `<section style="margin-bottom: 24px; padding: 14px 16px; background: var(--panel); border: 1px solid var(--border); border-left: 3px solid var(--warn); border-radius: 6px;">
        <h3 style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; color: var(--muted);">Blast radius</h3>
        <p style="margin: 0; font-size: 13px;">Failing source files: ${blastRadius.failingFiles.map(f => `<code>${esc(f)}</code>`).join(', ')}</p>
        ${blastRadius.relatedTickets.length
          ? `<p style="margin: 6px 0 0; font-size: 13px; color: var(--muted);">Also affected: ${blastRadius.relatedTickets.map(t => esc(t)).join(', ')}</p>`
          : ''}
      </section>`
    : ''}

  ${subTaskKey
    ? `<section style="margin-bottom: 24px; font-size: 13px;">📎 Jira sub-task: <a href="${esc(jiraBaseUrl ?? '')}/browse/${esc(subTaskKey)}" target="_blank">${esc(subTaskKey)}</a> · <a href="summary.md">summary.md</a></section>`
    : `<section style="margin-bottom: 24px; font-size: 13px;">📎 <a href="summary.md">summary.md</a></section>`}

  ${(summary.flakes?.length ?? 0) > 0
    ? `<section style="margin-bottom: 24px; padding: 14px 16px; background: var(--panel); border: 1px solid var(--border); border-left: 3px solid var(--warn); border-radius: 6px;">
        <h3 style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; color: var(--muted);">⚠ Flaky tests (passed on retry) — ${summary.flakes.length}</h3>
        <ul style="margin: 4px 0 0; padding-left: 20px; font-size: 12.5px;">
          ${summary.flakes.map(f => `<li><span class="pillar-pill ${esc(f.pillar)}" style="font-size: 9px; padding: 1px 5px; margin-right: 6px;">${esc(f.pillar)}</span> <code>${esc(f.file)}</code> › ${esc(f.test)} <span style="color: var(--muted);">(${f.attempts} attempts)</span></li>`).join('')}
        </ul>
      </section>`
    : ''}

  <h2 class="section-h">Failures (sorted by severity)</h2>
  ${failureCards || `<div class="empty"><b>No failures.</b>All pillars green.</div>`}
</main>
</body>
</html>`;
}

export function renderAggregateHtml(perTicket) {
  const totalPassed = perTicket.reduce((n, p) => n + (p.summary?.totalPassed ?? 0), 0);
  const totalFailed = perTicket.reduce((n, p) => n + (p.summary?.totalFailed ?? 0), 0);
  const totalDuration = perTicket.reduce((n, p) => n + (p.summary?.totalDuration ?? 0), 0);
  const allGreen = totalFailed === 0;
  const ts = new Date().toISOString();

  const rows = perTicket
    .map((p) => {
      const s = p.summary ?? {};
      const ok = !p.error && (s.overallPass ?? false);
      const status = p.error
        ? `<span style="color: var(--bad);">CRASH</span>`
        : ok ? `<span style="color: var(--good);">PASS</span>`
            : `<span style="color: var(--bad);">FAIL</span>`;
      return `<tr class="${ok ? 'pass' : 'fail'}">
        <td><a href="${esc(p.ticketId)}/results/index.html">${esc(p.ticketId)}</a></td>
        <td>${status}</td>
        <td class="totals">${s.totalPassed ?? 0} / ${s.totalFailed ?? 0}</td>
        <td>${s.totalDuration ? fmtMs(s.totalDuration) : '—'}</td>
        <td>${p.error ? esc(p.error.message ?? p.error) : ''}</td>
      </tr>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Ticket-run aggregate</title>
${STYLES}
</head>
<body>
<header class="top">
  <h1>Ticket-run aggregate</h1>
  <span class="badge ${allGreen ? 'good' : 'bad'}">${allGreen ? 'ALL GREEN' : `${totalFailed} FAILED`}</span>
  <span class="stats">
    <b class="good">${totalPassed} passed</b> ·
    <b class="bad">${totalFailed} failed</b> ·
    <b>${perTicket.length} tickets</b> ·
    <b>${fmtMs(totalDuration)}</b>
  </span>
  <span class="ts">${esc(ts)}</span>
</header>
<main>
  <table class="ticket-table">
    <thead>
      <tr><th>Ticket</th><th>Status</th><th>Passed / Failed</th><th>Duration</th><th>Note</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</main>
</body>
</html>`;
}
