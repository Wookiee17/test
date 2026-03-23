# Data Model: Ask Vivi Home Page Redesign

**Branch**: `001-vivi-home-redesign` | **Date**: 2026-03-19

---

## Entities

### AgendaMeeting

Represents a single calendar meeting returned from the agenda API for today's date.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | string | yes | Unique meeting ID |
| subject | string | yes | Meeting title/subject |
| start | string (ISO 8601) | yes | UTC start datetime |
| end | string (ISO 8601) | yes | UTC end datetime |
| lstart | number | no | Epoch start timestamp (fallback) |
| lend | number | no | Epoch end timestamp (fallback) |
| location | string | no | Physical location, may be null |
| onlinemeetinglink | string | no | Join URL; null if no online link |
| isorganizer | boolean | yes | Whether current user is organizer |
| isallday | boolean | no | All-day event flag |
| isactive | boolean | no | Active status |
| description | string | no | HTML body (not displayed in panel) |

**Derived (computed at render)**:
- `localStartTime`: Format `start` to user's locale time (e.g., "9:00 AM")
- `localEndTime`: Format `end` to user's locale time (e.g., "9:30 AM")
- `hasJoinLink`: `onlinemeetinglink != null && onlinemeetinglink.length > 0`

**Validation rules**:
- `subject` defaults to "Untitled Meeting" if empty
- Display at most 10 meetings in the panel; show scroll if more

---

### AgendaApiResponse

Response envelope from `GET /api/v1/{userId}?date={date}`.

| Field | Type | Notes |
|---|---|---|
| success | boolean | Request success flag |
| status_code | number | HTTP status mirrored |
| message | string | Human-readable result message |
| data.meetings | AgendaMeeting[] | Array of today's meetings |

---

### CrmRecord

Represents a recently viewed CRM item (contact, account/company, deal, or person).

| Field | Type | Required | Notes |
|---|---|---|---|
| id | string | yes | Record unique identifier |
| name | string | yes | Display name |
| type | 'contact' \| 'account' \| 'deal' \| 'people' | yes | Record category |
| avatarUrl | string | no | Profile image URL; null triggers initials fallback |
| initials | string | no | Derived from name (first letter of each word, max 2 chars) |

**Validation rules**:
- `initials` is derived: first letter of first word + first letter of last word (if exists), uppercased
- Display at most 10 items in the CRM cards row

---

### RecentlyViewedApiResponse

Response envelope from the recently viewed API endpoint.

| Field | Type | Notes |
|---|---|---|
| success | boolean | Request success flag |
| data.items | CrmRecord[] | Recently viewed records |

**Note**: Actual endpoint ID to be confirmed with backend. Pattern: `GET {API_BASE_URL}/{ENDPOINT_ID}?type={type}&limit=10`

---

### HomePanel

Represents one of the four summary panels on the home page.

| Field | Type | Notes |
|---|---|---|
| type | 'accounts' \| 'people' \| 'deals' \| 'meetings' | Panel identity |
| label | string | Display label ("Accounts", "People", "Deals", "Meetings") |
| status | 'loading' \| 'error' \| 'empty' \| 'loaded' | Current data state |
| items | CrmRecord[] \| AgendaMeeting[] | Panel content (type depends on panel type) |

---

## State Transitions

### AgendaMeeting Panel States

```
idle → loading → loaded (show meeting cards)
                └→ empty (no meetings today)
                └→ error (API failed — show error state)
```

### CrmRecord Panel States (per panel)

```
idle → loading → loaded (show record list)
                └→ empty (no recently viewed records of this type)
                └→ error (API failed — show error state, other panels unaffected)
```

---

## API Contracts

### Agenda API

```
GET {VITE_MEETINGS_DATA_API_BASE_URL}/api/v1/{userId}?date={YYYY-MM-DD}
Headers:
  authToken: {localStorage.getItem('authToken')}
  accept: application/json

Response 200:
{
  "success": true,
  "status_code": 200,
  "message": "Agenda retrieved successfully",
  "data": {
    "meetings": [ AgendaMeeting[] ]
  }
}

Response error (non-200 or network failure):
→ Panel shows error state, rest of home page unaffected
```

### Recently Viewed API (to be confirmed with backend)

```
GET {API_BASE_URL}/{ENDPOINT_ID}?type={type}&limit=10
Headers:
  authToken: {localStorage.getItem('authToken')}
  accept: application/json

Parameters:
  type: 'contact' | 'account' | 'deal' | 'people' (optional — omit for all types)
  limit: number (default 10)

Response 200:
{
  "success": true,
  "data": {
    "items": [ CrmRecord[] ]
  }
}
```
