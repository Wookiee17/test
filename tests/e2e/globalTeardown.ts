import type { FullConfig } from '@playwright/test';
import { JiraClient } from './jira/jiraClient.js';
import { loadJiraConfig } from './jira/configLoader.js';
import { extractFailures, extractPassedTitles } from './jira/errorExtractor.js';
import { findExistingTicket } from './jira/duplicateDetector.js';
import { resolvePassedTests } from './jira/statusSyncer.js';
import { appendToLog } from './jira/ticketLogger.js';
import type { JiraTicketPayload, RunSummary, AdfDocument } from './jira/types.js';

const RESULTS_PATH = 'tests/e2e/reports/test-results.json';

function buildDescription(
  testTitle: string,
  suitePath: string[],
  filePath: string,
  errorMessage: string,
  stackTrace: string | undefined,
  startTime: string,
  duration: number
): AdfDocument {
  const nodes = [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: `Test: ${[...suitePath, testTitle].join(' > ')}` }],
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: `File: ${filePath}` }],
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
    },
  ];

  if (stackTrace) {
    nodes.push({
      type: 'codeBlock',
      // @ts-expect-error attrs is valid on codeBlock ADF node
      attrs: { language: 'text' },
      content: [{ type: 'text', text: stackTrace.slice(0, 3000) }],
    } as typeof nodes[0]);
  }

  nodes.push({
    type: 'paragraph',
    content: [{ type: 'text', text: `Run: ${startTime} | Duration: ${duration}ms` }],
  });

  return { type: 'doc', version: 1, content: nodes };
}

export default async function globalTeardown(_config: FullConfig): Promise<void> {
  if (process.env.JIRA_ENABLED === 'false') {
    console.log('\n[JiraBot] Dry run — skipping Jira API calls\n');
    return;
  }

  const runTimestamp = new Date().toISOString();
  const summary: RunSummary = {
    created: [],
    commented: [],
    resolved: [],
    failed: [],
    runTimestamp,
  };

  try {
    const client = new JiraClient();
    const jiraConfig = loadJiraConfig();
    const projectKey = jiraConfig.project.key;

    const failures = extractFailures(RESULTS_PATH);
    const passedTitles = extractPassedTitles(RESULTS_PATH);

    // Process failures
    for (const failure of failures) {
      try {
        const existingKey = await findExistingTicket(failure.testTitle, client, projectKey);

        if (existingKey) {
          const msg =
            `Recurrence detected on ${runTimestamp}.\n` +
            `Error: ${failure.errorMessage}`;
          await client.addComment(existingKey, msg);
          summary.commented.push({ key: existingKey, testTitle: failure.testTitle });
          appendToLog({ runTimestamp, testTitle: failure.testTitle, jiraKey: existingKey, action: 'commented' });
          console.log(`[JiraBot] Commented on existing ticket ${existingKey} — ${failure.testTitle}`);
        } else {
          const payload: JiraTicketPayload = {
            fields: {
              project: { key: projectKey },
              summary: failure.errorMessage,
              description: buildDescription(
                failure.testTitle,
                failure.suitePath,
                failure.filePath,
                failure.errorMessage,
                failure.stackTrace,
                failure.startTime,
                failure.duration
              ),
              issuetype: { name: 'Bug' },
              labels: ['automated-test', 'playwright'],
              priority: { name: 'High' },
            },
          };

          // Epic link (US2)
          if (jiraConfig.epicKey && jiraConfig.field_mappings.epic_link) {
            payload.fields[jiraConfig.field_mappings.epic_link] = jiraConfig.epicKey;
          }

          const created = await client.createIssue(payload);
          created.testTitle = failure.testTitle;
          summary.created.push(created);
          appendToLog({ runTimestamp, testTitle: failure.testTitle, jiraKey: created.key, action: 'created' });
          console.log(`[JiraBot] Created ticket ${created.key} — ${failure.testTitle}`);
        }
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        summary.failed.push({ testTitle: failure.testTitle, reason });
        console.error(`[JiraBot] Failed to process "${failure.testTitle}": ${reason}`);
      }
    }

    // Resolve passed tests (US3)
    try {
      const resolved = await resolvePassedTests(passedTitles, client, jiraConfig);
      summary.resolved.push(...resolved);
    } catch (err) {
      console.error('[JiraBot] Status sync error:', err);
    }

  } catch (err) {
    // JiraClient constructor throws on missing creds — report but don't crash test run
    console.error('[JiraBot] Initialisation error:', err instanceof Error ? err.message : String(err));
    return;
  }

  // Print summary
  console.log('\n╔══════════════════════════════════╗');
  console.log('║       JiraBot Run Summary        ║');
  console.log('╠══════════════════════════════════╣');
  console.log(`║  Created   : ${String(summary.created.length).padEnd(20)}║`);
  console.log(`║  Commented : ${String(summary.commented.length).padEnd(20)}║`);
  console.log(`║  Resolved  : ${String(summary.resolved.length).padEnd(20)}║`);
  console.log(`║  Failed    : ${String(summary.failed.length).padEnd(20)}║`);
  console.log('╚══════════════════════════════════╝\n');

  if (summary.failed.length > 0) {
    console.warn('[JiraBot] Some tickets could not be processed:');
    for (const f of summary.failed) {
      console.warn(`  - ${f.testTitle}: ${f.reason}`);
    }
  }
}
