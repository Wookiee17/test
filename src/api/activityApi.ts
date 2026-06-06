import { config } from '@/config/env';
import appVersion from '@/version';
import { captureApiError } from '@/utils/errorTracking';

const BASE = config.apis.main;

/* ─── Activity Types ─── */
// Union keeps 'MESSAGE' because synced feed sources may still emit it; the create
// UI only offers the tabs in CREATE_ACTIVITY_TABS below.
export const ACTIVITY_TYPES = ['CALL', 'EMAIL', 'MEETING', 'DM', 'NOTE', 'TASK', 'MESSAGE'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

// Activity types offered as tabs in the Log/Edit Activity dialog (SAL-600).
export const CREATE_ACTIVITY_TABS = ['CALL', 'EMAIL', 'MEETING', 'DM', 'NOTE', 'TASK'] as const;
export type CreateActivityTab = (typeof CREATE_ACTIVITY_TABS)[number];

/* ─── Manual interaction types (logged from the contact header) ─── */
// Type-only quick-log: the chosen GUID is POSTed to /F3A1B290 as `activityTypeId`.
export interface InteractionType {
  id: string;
  label: string;
}
export const INTERACTION_TYPES: InteractionType[] = [
  { id: 'f58d561e-c9b3-4105-b4c2-3f3b68fe9532', label: 'Email Sent' },
  { id: 'e237569a-3683-436b-94aa-a1d366099c3e', label: 'Meeting' },
  { id: '1711fdf1-797d-4abf-8bb0-69a8a9759eda', label: 'Incoming Call' },
  { id: '69f5d7ee-28af-41c6-b31f-3b778e4714e5', label: 'Outgoing Call' },
  { id: '93f798d6-5451-4059-ba1e-bd0d98438c50', label: 'WhatsApp Message' },
  { id: '02c95eb6-57c9-48c2-a0ac-0d1ab45d195c', label: 'Text Sent' },
  { id: 'f2310e42-1f46-468b-a68c-28caaf29b8e2', label: 'LinkedIn Connection Request Sent' },
  { id: '1c3b8cdb-5e64-42d9-98ce-4ece3bd351a6', label: 'LinkedIn Message Sent' },
  { id: '51d1f4ac-3d44-4cf8-a7e5-8e679d546c44', label: 'LinkedIn Message Received' },
];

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
  // DM / Note / Message (generic)
  subject?: string;
  body?: string;
  // Task-specific
  dueDate?: string;
  isCompleted?: boolean;
}

export interface LogActivityResponse {
  success: boolean;
  activityId: string;
  taskId: string;
  crmSyncStatus?: string;
  crmSyncError?: string;
}

/* ─── Entity + Update types (SAL-600) ─── */
export interface ContactActivity {
  activityId: string;
  activityType: ActivityType;
  occurredAt?: string;
  note?: string;
  metadata?: Record<string, unknown>;
  crmSyncStatus?: string;
  crmSyncError?: string;
  source?: string;
  [key: string]: unknown;
}

// Generic PATCH contract: note required, metadata optional and REPLACES existing.
export interface UpdateActivityRequest {
  note: string;
  metadata?: Record<string, unknown>;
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
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/F3A1B290', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
      throw new Error(`${res.status}`);
    }
    return res.json();
  },

  // POST F3A1B290 — log a manual interaction by activity-type GUID (type-only)
  logInteraction: async (contactId: string, activityTypeId: string): Promise<LogActivityResponse> => {
    const versionParam = `appVersion=${encodeURIComponent(appVersion.version)}`;
    const startTime = Date.now();
    const res = await fetch(`${BASE}/F3A1B290?${versionParam}`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ contactId, activityTypeId }),
    });
    if (!res.ok) {
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/F3A1B290', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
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
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/D4E5F6A7', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
      throw new Error(`${res.status}`);
    }
    return res.json();
  },

  // GET B2C3D4E5/contacts/{contactId}/activities — list activities (local + CRM)
  listContactActivities: async (
    contactId: string,
    opts: { page?: number; pageSize?: number; type?: string } = {}
  ): Promise<ContactActivity[]> => {
    const query = new URLSearchParams();
    query.set('page', String(opts.page ?? 1));
    query.set('pageSize', String(opts.pageSize ?? 50));
    if (opts.type) query.set('type', opts.type);
    const startTime = Date.now();
    const res = await fetch(
      `${BASE}/B2C3D4E5/contacts/${encodeURIComponent(contactId)}/activities?${query.toString()}`,
      { headers: { authToken: localStorage.getItem('authToken') || '' } }
    );
    if (!res.ok) {
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/B2C3D4E5', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
      throw new Error(`${res.status}`);
    }
    const json = await res.json();
    // Endpoint may return an array or a paged envelope; normalise to an array.
    if (Array.isArray(json)) return json as ContactActivity[];
    return (json?.activities || json?.data || json?.items || []) as ContactActivity[];
  },

  // GET C3D4E5F6/{activityId} — fetch a single activity
  getActivity: async (activityId: string): Promise<ContactActivity> => {
    const startTime = Date.now();
    const res = await fetch(`${BASE}/C3D4E5F6/${encodeURIComponent(activityId)}`, {
      headers: { authToken: localStorage.getItem('authToken') || '' },
    });
    if (!res.ok) {
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/C3D4E5F6', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
      throw new Error(`${res.status}`);
    }
    return res.json();
  },

  // GET A8B9C0D1/{activityId} — fetch full email/activity detail (complete body)
  // SAL-596: used by the contact-timeline email full view to load the untruncated body.
  getEmailDetail: async (activityId: string): Promise<Record<string, unknown>> => {
    const startTime = Date.now();
    const res = await fetch(`${BASE}/A8B9C0D1/${encodeURIComponent(activityId)}`, {
      headers: { authToken: localStorage.getItem('authToken') || '' },
    });
    if (!res.ok) {
      captureApiError({ endpoint: '/A8B9C0D1', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      throw new Error(`${res.status}`);
    }
    return res.json();
  },

  // PATCH D4E5F6A7/{activityId} — update an activity (note required; metadata replaces)
  updateActivity: async (activityId: string, body: UpdateActivityRequest): Promise<void> => {
    const startTime = Date.now();
    const res = await fetch(`${BASE}/D4E5F6A7/${encodeURIComponent(activityId)}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/D4E5F6A7', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
      throw new Error(`${res.status}`);
    }
  },

  // DELETE E5F6A7B8/{activityId} — delete an activity
  deleteActivity: async (activityId: string): Promise<void> => {
    const startTime = Date.now();
    const res = await fetch(`${BASE}/E5F6A7B8/${encodeURIComponent(activityId)}`, {
      method: 'DELETE',
      headers: { authToken: localStorage.getItem('authToken') || '' },
    });
    if (!res.ok) {
      if (res.status >= 500 || res.status === 0) {
        captureApiError({ endpoint: '/E5F6A7B8', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
      }
      throw new Error(`${res.status}`);
    }
  },
};
