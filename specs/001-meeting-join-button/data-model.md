# Data Model: Homepage Meeting Join Button

**Branch**: `001-meeting-join-button` | **Date**: 2026-04-21

## Entities

### AgendaMeeting (existing — read only)

Source: `src/components/askVivi/home/types.ts`

| Field              | Type                  | Description                              |
|--------------------|-----------------------|------------------------------------------|
| id                 | string                | Unique meeting identifier                |
| subject            | string                | Meeting title                            |
| start              | string (ISO date)     | Meeting start time                       |
| end                | string (ISO date)     | Meeting end time                         |
| onlinemeetinglink  | string \| null        | Explicit meeting URL (Teams, Zoom, etc.) |
| description        | string \| undefined   | Meeting description (may contain embedded URLs) |
| location           | string \| null        | Physical location                        |
| isorganizer        | boolean               | Whether current user organized this meeting |
| isallday           | boolean \| undefined  | Whether meeting is all-day               |
| isactive           | boolean \| undefined  | Whether meeting is currently active      |

### PlaybookModel (existing — read only)

Source: `src/types/index.ts`

| Field       | Type                  | Description                     |
|-------------|-----------------------|---------------------------------|
| id          | string                | Unique playbook identifier      |
| name        | string                | Playbook display name           |
| isActive    | boolean               | Whether playbook is active      |
| description | string                | Playbook description            |
| headings    | PlaybookHeadingModel[] | Nested headings with questions |
| createdAt   | string                | Creation timestamp              |
| updatedAt   | string                | Last update timestamp           |

### PlaybookResponseModel (existing — read only)

Source: `src/types/index.ts`

| Field       | Type            | Description              |
|-------------|-----------------|--------------------------|
| success     | boolean         | API success flag         |
| message     | string          | Response message         |
| status_code | number          | HTTP status code         |
| data        | PlaybookModel[] | Array of playbooks       |

## State Transitions

### Join Button State Machine

```
[idle] → click → [checking_playbooks]
  ├─ 0 playbooks → [show_toast] → [launching_recorder] → [done]
  ├─ 1 playbook  → [auto_selected] → [launching] → [done]
  └─ N playbooks → [picker_open] → user_selects → [launching] → [done]

[launching]:
  1. Open meeting URL in new tab (if exists)
  2. Fire deep link: saleslifeaiapp://start?email=...&token=...&env=...
  3. POST /36946D9B?playbookId={id}&meetingId={id}
  4. Set localStorage: recording_{meetingId} = "true"
  5. Set localStorage: callId = meetingId
  6. Button disabled → [done]

[done] → API failure → [idle] (re-enable button)
```

## localStorage Keys (written by this feature)

| Key                        | Value         | Purpose                           |
|----------------------------|---------------|-----------------------------------|
| `recording_{meetingId}`    | "true"/"false"| Track active recording state      |
| `callId`                   | string        | Current recording call ID         |
| `playbook_{meetingId}`     | string        | Selected playbook ID for meeting  |

## API Endpoints Used

| Endpoint ID | Method | URL Pattern                                  | Purpose                    |
|-------------|--------|----------------------------------------------|----------------------------|
| DFF73F59    | GET    | `{API_BASE_URL}/DFF73F59`                    | Fetch user's playbooks     |
| 36946D9B    | POST   | `{API_BASE_URL}/36946D9B?playbookId=X&meetingId=Y` | Start recording session |

## Deep Link Protocol

```
saleslifeaiapp://start?email={email}&token={authToken}&env={envCode}
```

- `email`: from `localStorage.getItem("email")`
- `token`: from `localStorage.getItem("authToken")`
- `envCode`: "P" (production), "S" (staging), "D" (development) — derived from `config.app.env`
