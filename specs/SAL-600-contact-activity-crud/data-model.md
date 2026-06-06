# Data Model: SAL-600 Contact Activity CRUD

Frontend-only types. No local persistence schema changes (timeline is fetched, not cached in IndexedDB for activities).

## Activity types

```ts
// src/api/activityApi.ts
// Union keeps 'MESSAGE' (synced sources may still emit it; avoids type-errors in getValidTab/timeline).
export const ACTIVITY_TYPES = ['CALL', 'EMAIL', 'MEETING', 'DM', 'NOTE', 'TASK', 'MESSAGE'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];
// Create UI tabs exclude MESSAGE:
export const CREATE_ACTIVITY_TABS = ['CALL', 'EMAIL', 'MEETING', 'DM', 'NOTE', 'TASK'] as const;
```

## ContactActivity (entity returned by list / get-one)

| Field | Type | Notes |
|-------|------|-------|
| `activityId` | `string` | mutable id used by PATCH/DELETE/GET-one |
| `activityType` | `ActivityType` | discriminator |
| `occurredAt` | `string` (ISO) | when it happened |
| `note` | `string?` | primary text (maps to callNotes/emailBody/meetingNotes/body) |
| `metadata` | `Record<string, unknown>?` | type-specific fields (outcome, direction, duration, subject, dueDate, isCompleted, attendees…) |
| `crmSyncStatus` | `string?` | from create/list response |
| `crmSyncError` | `string?` | from create/list response |
| `source` | `string?` | e.g. `MANUAL` / `LOCAL` / `CRM` — drives `isManual` |

```ts
export interface ContactActivity {
  activityId: string;
  activityType: ActivityType;
  occurredAt?: string;
  note?: string;
  metadata?: Record<string, unknown>;
  crmSyncStatus?: string;
  crmSyncError?: string;
  source?: string;
}
```

## Per-type form data (UI state — drives both create and edit)

| Type | Fields | Required (FR-007) |
|------|--------|-------------------|
| CALL | `callNotes`, `callOutcome`, `callDirection`, `callDurationSeconds`, `occurredAt` | `callOutcome` |
| EMAIL | `emailBody`, `emailDirection`, `subject`, `occurredAt` | `subject` |
| MEETING | `meetingNotes`, `meetingOutcome`, `meetingStartTime`, `meetingDurationSeconds`, `attendees` | `meetingStartTime` |
| DM | `subject`, `body`, `occurredAt` | `body` |
| NOTE | `body`, `occurredAt` | `body` |
| TASK | `body`, `dueDate`, `isCompleted` | `body` |

> Required-field set is the planning default (FR-007); a single source of truth lives in `activityFormMapping.ts` as `requiredFields[type]` and is trivially adjustable.

## Request payloads

```ts
// Create (existing endpoint, extended)
export interface LogActivityRequest {
  contactId: string;
  activityType: ActivityType;
  occurredAt?: string;
  // call
  callOutcome?: CallOutcome; callDirection?: CallDirection;
  callDurationSeconds?: number; callNotes?: string;
  // email
  emailBody?: string; emailDirection?: EmailDirection;
  // meeting
  attendees?: string[]; meetingOutcome?: MeetingOutcome;
  meetingStartTime?: string; meetingDurationSeconds?: number; meetingNotes?: string;
  // dm / note / task (generic)
  subject?: string; body?: string;
  dueDate?: string; isCompleted?: boolean;
}

// Update (generic PATCH contract)
export interface UpdateActivityRequest {
  note: string;                            // required
  metadata?: Record<string, unknown>;      // optional, REPLACES existing
}
```

## State transitions

- **Create** → activity appears in feed (refresh). `crmSyncStatus` may be pending.
- **Edit** → `note`/`metadata` replaced; feed reflects new values on refresh.
- **Delete** → activity removed server-side; disappears from feed on refresh.
- A TASK additionally toggles `isCompleted` (within metadata) via edit.

## Timeline payload extension

```ts
// src/components/contact/timeline/types.ts — InteractionPayload gains:
activityId?: string;   // present only for mutable rep-logged rows
isManual?: boolean;    // true → show edit/delete affordances (FR-009)
```
