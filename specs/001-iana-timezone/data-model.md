# Data Model: IANA Timezone IDs

## Entities

### User Timezone Setting

| Attribute     | Previous Format        | New Format                  |
|---------------|------------------------|-----------------------------|
| settingId     | `019642f3-12a7-797f-a9fa-a05bf03bf60e` (unchanged) | Same                        |
| settingValue  | UTC offset: `±HH:MM` (e.g., "+05:30", "-05:00") | IANA timezone ID (e.g., "America/New_York", "Asia/Kolkata") |

**Storage**: Server-side via API endpoints. No local storage of timezone value (only `authToken` and `timezoneDismissed` flag stored locally).

**Lifecycle**:
1. Created on first login (POST to save endpoint)
2. Checked on every dashboard load (GET from fetch endpoint)
3. Updated when user confirms timezone change via modal (POST with `isForced=true`)

### API Contracts (unchanged endpoints, new value format)

**Save timezone** — `POST /8D4196C7`
- Query params: `settingId={uuid}&settingValue={encodeURIComponent(ianaTimezoneId)}`
- Optional: `&isForced=true` (for modal updates)
- Header: `authToken` required
- Body: empty
- Value example: `settingValue=America%2FNew_York`

**Fetch timezone** — `GET /52CF3957`
- Query params: `settingId={uuid}`
- Header: `authToken` required
- Response: comma-separated string of IANA timezone IDs (e.g., `"America/New_York"` or `"America/New_York, Europe/London"`)
