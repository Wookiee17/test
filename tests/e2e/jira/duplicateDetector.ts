import type { JiraClient } from './jiraClient.js';

export async function findExistingTicket(
  testTitle: string,
  client: JiraClient,
  projectKey: string
): Promise<string | null> {
  const safeTitle = testTitle.toLowerCase().trim().replace(/"/g, '\\"');
  const jql =
    `project = ${projectKey} AND labels = "automated-test" ` +
    `AND summary ~ "${safeTitle}" AND status != Done ` +
    `ORDER BY created DESC`;

  try {
    const issues = await client.searchIssues(jql);
    return issues.length > 0 ? issues[0].key : null;
  } catch (err) {
    console.warn(`[DuplicateDetector] Search failed for "${testTitle}":`, err);
    return null;
  }
}
