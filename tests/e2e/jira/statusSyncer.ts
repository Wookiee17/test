import type { JiraClient } from './jiraClient.js';
import type { JiraConfig } from './types.js';
import { readLog, appendToLog } from './ticketLogger.js';

export async function resolvePassedTests(
  passedTitles: string[],
  client: JiraClient,
  config: JiraConfig
): Promise<string[]> {
  if (passedTitles.length === 0) return [];

  const log = readLog();
  const createdEntries = log.filter(e => e.action === 'created');

  // Find log entries whose testTitle is now passing
  const toResolve = createdEntries.filter(entry =>
    passedTitles.some(t => t.toLowerCase().trim() === entry.testTitle.toLowerCase().trim())
  );

  if (toResolve.length === 0) return [];

  const resolved: string[] = [];
  const runTimestamp = new Date().toISOString();

  // Cache transition IDs — one GET /transitions call per unique issue (keyed by project)
  const transitionCache = new Map<string, string>();

  for (const entry of toResolve) {
    try {
      // Verify ticket is still open
      const issues = await client.searchIssues(
        `key = ${entry.jiraKey} AND status != Done`
      );
      if (issues.length === 0) continue; // already done or deleted

      // Get transition ID for "Done"
      let transitionId = transitionCache.get(entry.jiraKey);
      if (!transitionId) {
        const transitions = await client.getTransitions(entry.jiraKey);
        const doneTransition = transitions.find(
          t => t.name.toLowerCase() === config.status_mapping.completed.toLowerCase()
        );
        if (!doneTransition) {
          console.warn(`[StatusSyncer] No "${config.status_mapping.completed}" transition found for ${entry.jiraKey}`);
          continue;
        }
        transitionId = doneTransition.id;
        transitionCache.set(entry.jiraKey, transitionId);
      }

      await client.transitionIssue(entry.jiraKey, transitionId);
      appendToLog({ runTimestamp, testTitle: entry.testTitle, jiraKey: entry.jiraKey, action: 'resolved' });
      resolved.push(entry.jiraKey);
      console.log(`[JiraBot] Resolved ticket ${entry.jiraKey} — ${entry.testTitle}`);
    } catch (err) {
      console.warn(`[StatusSyncer] Failed to resolve ${entry.jiraKey}:`, err);
    }
  }

  return resolved;
}
