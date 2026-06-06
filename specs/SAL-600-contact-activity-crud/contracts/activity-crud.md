# API Contract: Contact Activity CRUD

Base: `config.apis.main`. All requests send header `authToken: <localStorage authToken>`. JSON bodies use `Content-Type: application/json`.

## Create — `POST /F3A1B290` *(exists)*

Body: `{ contactId, activityType, ...type-specific fields, occurredAt? }`

Type-specific fields:
- **CALL**: `callNotes`, `callOutcome`, `callDirection`, `callDurationSeconds`, `occurredAt`
- **NOTE**: `body`
- **TASK**: `body`, `dueDate`, `isCompleted`
- **EMAIL**: `emailBody`, `emailDirection`, `subject`
- **MEETING**: `meetingNotes`, `meetingOutcome`, `meetingStartTime`, `meetingDurationSeconds`
- **DM**: `body`, `subject`

Response: `{ success, activityId, ...crmSyncStatus, crmSyncError? }`

## List (per contact) — `GET /B2C3D4E5/contacts/{contactId}/activities`

Query: `page`, `pageSize`, optional `type` (e.g. `Call`). Merges local + CRM. Returns activity records including `activityId` and a source/sync indicator. **Used as the authoritative source for the mutable subset (R1 fallback).**

## Get one — `GET /C3D4E5F6/{activityId}`

Returns a single `ContactActivity` (used for edit pre-fill if the feed payload is insufficient).

## Update — `PATCH /D4E5F6A7/{activityId}`

Body: `{ note: string /* required */, metadata?: Record<string, unknown> /* optional, REPLACES existing */ }`

> The same opaque ID also serves a GET (`searchActivityLogs`); method disambiguates.

## Delete — `DELETE /E5F6A7B8/{activityId}`

No body. Removes the activity. (No automated test exercises this path — project policy.)

## Timeline (full feed) — `GET /B9C4E2A7?contactId={contactId}` *(exists)*

Merged chronological feed (both activity tables + DMs + events). Consumed by `useContactTimelineData`. Per-entry raw object is read for `activityId` + source discriminator to flag mutable rows.

## Frontend client surface (`src/api/activityApi.ts`)

```ts
activityApi.logActivity(req: LogActivityRequest): Promise<LogActivityResponse>   // exists
activityApi.listContactActivities(contactId, { page?, pageSize?, type? }): Promise<ContactActivity[]>  // add
activityApi.getActivity(activityId: string): Promise<ContactActivity>            // add
activityApi.updateActivity(activityId: string, body: UpdateActivityRequest): Promise<void>  // add (PATCH)
activityApi.deleteActivity(activityId: string): Promise<void>                    // add (DELETE)
```

All added methods: throw `new Error(String(res.status))` on non-ok and `captureApiError(...)` like existing methods.
