import type { JiraTicketPayload, JiraCreatedTicket, Transition } from './types.js';

interface SearchResult {
  key: string;
  fields: {
    summary: string;
    status: { name: string };
  };
}

export class JiraClient {
  private readonly baseUrl: string;
  private readonly authHeader: string;

  constructor() {
    const baseUrl = process.env.JIRA_BASE_URL?.replace(/\/$/, '');
    const email = process.env.JIRA_EMAIL;
    const token = process.env.JIRA_API_TOKEN;

    const missing: string[] = [];
    if (!baseUrl) missing.push('JIRA_BASE_URL');
    if (!email) missing.push('JIRA_EMAIL');
    if (!token) missing.push('JIRA_API_TOKEN');

    if (missing.length > 0) {
      throw new Error(
        `[JiraClient] Missing required environment variables: ${missing.join(', ')}.\n` +
        `Set them in .env.local (local) or as pipeline secrets (CI).`
      );
    }

    this.baseUrl = baseUrl!;
    this.authHeader = 'Basic ' + Buffer.from(`${email}:${token}`).toString('base64');
  }

  private async fetchWithRetry(url: string, options: RequestInit, attempt = 1): Promise<Response> {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Authorization': this.authHeader,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(options.headers as Record<string, string> ?? {}),
      },
    });

    if ((res.status === 429 || res.status >= 500) && attempt <= 3) {
      const delay = Math.pow(2, attempt - 1) * 1000;
      console.warn(`[JiraClient] HTTP ${res.status} — retrying in ${delay}ms (attempt ${attempt}/3)`);
      await new Promise(r => setTimeout(r, delay));
      return this.fetchWithRetry(url, options, attempt + 1);
    }

    return res;
  }

  async createIssue(payload: JiraTicketPayload): Promise<JiraCreatedTicket> {
    const res = await this.fetchWithRetry(`${this.baseUrl}/rest/api/3/issue`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`[JiraClient] createIssue failed (${res.status}): ${body}`);
    }

    const data = await res.json() as { id: string; key: string; self: string };
    return { id: data.id, key: data.key, self: data.self, testTitle: '' };
  }

  async searchIssues(jql: string): Promise<SearchResult[]> {
    const params = new URLSearchParams({
      jql,
      maxResults: '5',
      fields: 'summary,status',
    });

    const res = await this.fetchWithRetry(
      `${this.baseUrl}/rest/api/3/issue/search?${params}`,
      { method: 'GET' }
    );

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`[JiraClient] searchIssues failed (${res.status}): ${body}`);
    }

    const data = await res.json() as { issues: SearchResult[] };
    return data.issues ?? [];
  }

  async addComment(issueKey: string, message: string): Promise<void> {
    const body = {
      body: {
        type: 'doc',
        version: 1,
        content: [{
          type: 'paragraph',
          content: [{ type: 'text', text: message }],
        }],
      },
    };

    const res = await this.fetchWithRetry(
      `${this.baseUrl}/rest/api/3/issue/${issueKey}/comment`,
      { method: 'POST', body: JSON.stringify(body) }
    );

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`[JiraClient] addComment failed (${res.status}): ${text}`);
    }
  }

  async getTransitions(issueKey: string): Promise<Transition[]> {
    const res = await this.fetchWithRetry(
      `${this.baseUrl}/rest/api/3/issue/${issueKey}/transitions`,
      { method: 'GET' }
    );

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`[JiraClient] getTransitions failed (${res.status}): ${text}`);
    }

    const data = await res.json() as { transitions: Transition[] };
    return data.transitions ?? [];
  }

  async transitionIssue(issueKey: string, transitionId: string): Promise<void> {
    const res = await this.fetchWithRetry(
      `${this.baseUrl}/rest/api/3/issue/${issueKey}/transitions`,
      { method: 'POST', body: JSON.stringify({ transition: { id: transitionId } }) }
    );

    if (res.status !== 204 && !res.ok) {
      const text = await res.text();
      throw new Error(`[JiraClient] transitionIssue failed (${res.status}): ${text}`);
    }
  }
}
