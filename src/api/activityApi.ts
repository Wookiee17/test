import { config } from '@/config/env';
import appVersion from '@/version';
import { captureApiError } from '@/utils/errorTracking';

const BASE = config.apis.main;

/* ─── Activity Types ─── */
export const ACTIVITY_TYPES = ['CALL', 'EMAIL', 'MEETING', 'DM', 'MESSAGE'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/* ─── Call Enums ─── */
export const CALL_OUTCOMES = [
  { value: 'BUSY', label: 'Busy' },
  { value: 'CONNECTED', label: 'Connected' },
  { value: 'LEFT_LIVE_MESSAGE', label: 'Left live message' },
  { value: 'LEFT_VOICEMAIL', label: 'Left voicemail' },
  { value: 'NO_ANSWER', label: 'No answer' },
  { value: 'WRONG_NUMBER', label: 'Wrong number' },
] as const;
export type CallOutcome = (typeof CALL_OUTCOMES)[number]['value'];

export const CALL_DIRECTIONS = [
  { value: 'INBOUND', label: 'Inbound' },
  { value: 'OUTBOUND', label: 'Outbound' },
] as const;
export type CallDirection = (typeof CALL_DIRECTIONS)[number]['value'];

/* ─── Email Enums ─── */
export const EMAIL_DIRECTIONS = [
  { value: 'INBOUND', label: 'Inbound' },
  { value: 'OUTBOUND', label: 'Outbound' },
] as const;
export type EmailDirection = (typeof EMAIL_DIRECTIONS)[number]['value'];

/* ─── Meeting Enums ─── */
export const MEETING_OUTCOMES = [
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'RESCHEDULED', label: 'Rescheduled' },
  { value: 'NO_SHOW', label: 'No show' },
  { value: 'CANCELED', label: 'Canceled' },
] as const;
export type MeetingOutcome = (typeof MEETING_OUTCOMES)[number]['value'];

/* ─── Request / Response ─── */
export interface LogActivityRequest {
  contactId: string;
  activityType: ActivityType;
  occurredAt?: string;
  // Call-specific
  callOutcome?: CallOutcome;
  callDirection?: CallDirection;
  callDurationSeconds?: number;
  callNotes?: string;
  // Email-specific
  emailBody?: string;
  emailDirection?: EmailDirection;
  // Meeting-specific
  attendees?: string[];
  meetingOutcome?: MeetingOutcome;
  meetingStartTime?: string;
  meetingDurationSeconds?: number;
  meetingNotes?: string;
  // DM / Message (generic)
  subject?: string;
  body?: string;
}

export interface LogActivityResponse {
  success: boolean;
  activityId: string;
  taskId: string;
}

/* ─── Helpers ─── */
function authHeaders(): Record<string, string> {
  return {
    authToken: localStorage.getItem('authToken') || '',
    'Content-Type': 'application/json',
  };
}

/* ─── API ─── */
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
    const startTime = Date.now();
    const res = await fetch(
      `${BASE}/F3A1B290?${versionParam}`,
      {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      }
    );
    if (!res.ok) {
      captureApiError({ endpoint: '/F3A1B290', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      throw new Error(`${res.status}`);
    }
    return res.json();
  },

  // GET D4E5F6A7 — search activity logs
  searchActivityLogs: async (params: Record<string, string>): Promise<unknown> => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''))
    ).toString();
    const startTime = Date.now();
    const res = await fetch(`${BASE}/D4E5F6A7${query ? `?${query}` : ''}`, {
      headers: { authToken: localStorage.getItem('authToken') || '' },
    });
    if (!res.ok) {
      captureApiError({ endpoint: '/D4E5F6A7', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      throw new Error(`${res.status}`);
    }
    return res.json();
  },
};
