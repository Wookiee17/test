# Data Model: Activity Log Tabbed UI

**Feature**: `5165-activity-log-tabs` | **Date**: 2026-04-16

## Entities

### ActivityType (Enum)

Extends the existing `ACTIVITY_TYPES` array to include `MEETING`.

| Value     | Tab Label | Description                     |
|-----------|-----------|----------------------------------|
| `CALL`    | Call      | Phone call interaction           |
| `EMAIL`   | Email     | Email interaction                |
| `MEETING` | Meeting   | In-person or virtual meeting     |
| `DM`      | DM        | Direct message interaction       |
| `MESSAGE` | Message   | General message interaction      |

### CallOutcome (Enum)

| Value                | Display Label       |
|----------------------|---------------------|
| `BUSY`               | Busy                |
| `CONNECTED`          | Connected           |
| `LEFT_LIVE_MESSAGE`  | Left live message   |
| `LEFT_VOICEMAIL`     | Left voicemail      |
| `NO_ANSWER`          | No answer           |
| `WRONG_NUMBER`       | Wrong number        |

### CallDirection (Enum)

| Value      | Display Label |
|------------|---------------|
| `INBOUND`  | Inbound       |
| `OUTBOUND` | Outbound      |

### MeetingOutcome (Enum)

| Value          | Display Label |
|----------------|---------------|
| `SCHEDULED`    | Scheduled     |
| `COMPLETED`    | Completed     |
| `RESCHEDULED`  | Rescheduled   |
| `NO_SHOW`      | No show       |
| `CANCELED`     | Canceled      |

### LogActivityRequest (Extended)

Extends the existing `LogActivityRequest` interface.

| Field            | Type               | Required | Notes                                      |
|------------------|--------------------|----------|---------------------------------------------|
| `contactId`      | `string`           | Yes      | UUID of the contact (existing)              |
| `activityType`   | `ActivityType`     | Yes      | Now includes MEETING (existing + extended)  |
| `subject`        | `string`           | Yes      | Required across all tabs (existing)         |
| `body`           | `string`           | No       | Rich text content (existing)                |
| `occurredAt`     | `string`           | No       | ISO 8601 datetime — now supports any date   |
| `callOutcome`    | `CallOutcome`      | No       | Only for CALL type                          |
| `callDirection`  | `CallDirection`    | No       | Only for CALL type                          |
| `meetingOutcome` | `MeetingOutcome`   | No       | Only for MEETING type                       |
| `meetingStartTime` | `string`         | No       | ISO 8601 datetime, only for MEETING type    |
| `followUpTask`   | `FollowUpTask`     | No       | Only for MEETING type                       |

### FollowUpTask

| Field      | Type     | Required | Notes                                           |
|------------|----------|----------|-------------------------------------------------|
| `taskType` | `string` | Yes      | Default: "To-do"                                |
| `dueDate`  | `string` | Yes      | ISO 8601 date, default: 3 business days from now |

### LogActivityResponse (Existing — No Changes)

| Field        | Type      | Notes                          |
|--------------|-----------|--------------------------------|
| `success`    | `boolean` | Whether activity was created   |
| `activityId` | `string`  | UUID of the created activity   |
| `taskId`     | `string`  | UUID of the associated task    |

## State Transitions

### Dialog State

```
CLOSED → OPEN (user clicks PlusCircle button)
OPEN → TAB_SWITCH (user clicks different tab)
OPEN → SUBMITTING (user clicks submit — button shows "Saving...")
SUBMITTING → CLOSED (success — toast shown, timeline refreshed)
SUBMITTING → OPEN (failure — error toast, form data preserved)
OPEN → CLOSED (user clicks Cancel or X or clicks outside)
```

### Tab Memory State

```
NO_PREFERENCE → TAB_SELECTED (first tab switch)
TAB_SELECTED → TAB_SELECTED (subsequent switches, overwrite previous)
TAB_SELECTED → NO_PREFERENCE (page navigation / component unmount)
```

### Form Data Per Tab

```
EMPTY → DIRTY (user modifies any field)
DIRTY → DIRTY (continued edits, preserved across tab switches)
DIRTY → EMPTY (dialog closed or successful submission)
DIRTY → DIRTY (failed submission — data preserved)
```

## Relationships

```
LogActivityDialog (1) ──contains──▷ (5) TabForms
  └── CallTabForm        → uses CallOutcome, CallDirection enums
  └── EmailTabForm       → basic fields only
  └── MeetingTabForm     → uses MeetingOutcome enum, FollowUpTask entity
  └── SimpleTabForm (DM) → basic fields only
  └── SimpleTabForm (Message) → basic fields only

ContactTimelineFeed (1) ──opens──▷ (1) LogActivityDialog
  └── passes contactId, onSuccess callback

LogActivityRequest ──sent to──▷ POST F3A1B290
  └── returns LogActivityResponse
```

## Validation Rules

| Field          | Rule                                                    |
|----------------|----------------------------------------------------------|
| `subject`      | Required, minimum 1 character after trimming             |
| `body`         | Optional, no length limit                                |
| `occurredAt`   | Optional, must be valid ISO 8601 if provided             |
| `callOutcome`  | Optional, must be one of CallOutcome enum values         |
| `callDirection`| Optional, must be one of CallDirection enum values        |
| `meetingOutcome`| Optional, must be one of MeetingOutcome enum values     |
| `followUpTask.taskType` | Required if followUpTask provided              |
| `followUpTask.dueDate`  | Required if followUpTask provided, valid ISO date |
