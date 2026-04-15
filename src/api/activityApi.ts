import { config } from '@/config/env';
import appVersion from '@/version';

const BASE = config.apis.main;

export const ACTIVITY_TYPES = ['EMAIL', 'CALL', 'DM', 'MESSAGE'] as const;
export type ActivityType = typeof ACTIVITY_TYPES[number];

export interface LogActivityRequest {
  contactId: string;
  activityType: ActivityType;
  subject: string;
  body?: string;
  occurredAt?: string;
}

export interface LogActivityResponse {
  success: boolean;
  activityId: string;
  taskId: string;
}

function authHeaders(): Record<string, string> {
  return {
    authToken: localStorage.getItem('authToken') || '',
    'Content-Type': 'application/json',
  };
}

export const activityApi = {
  // GET D8F4A291 — fetch audit entity types (with static fallback)
  getEntityTypes: async (): Promise<string[]> => {
    try {
      const res = await fetch(`${BASE}/D8F4A291`, {
        headers: { authToken: localStorage.getItem('authToken') || '' },
      });
      if (!res.ok) return [...ACTIVITY_TYPES];
      return res.json();
    } catch {
      return [...ACTIVITY_TYPES];
    }
  },

  // POST F3A1B290 — log manual activity
  logActivity: async (data: LogActivityRequest): Promise<LogActivityResponse> => {
    const versionParam = `appVersion=${encodeURIComponent(appVersion.version)}`;
    const res = await fetch(
      `${BASE}/F3A1B290?${versionParam}`,
      {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  // GET D4E5F6A7 — search activity logs
  searchActivityLogs: async (params: Record<string, string>): Promise<unknown> => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''))
    ).toString();
    const res = await fetch(`${BASE}/D4E5F6A7${query ? `?${query}` : ''}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('authToken') || ''}` },
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },
};
