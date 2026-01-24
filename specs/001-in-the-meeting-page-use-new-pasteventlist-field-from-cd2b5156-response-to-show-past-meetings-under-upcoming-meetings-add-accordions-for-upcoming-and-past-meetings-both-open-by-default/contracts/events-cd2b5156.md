# Contract: /CD2B5156 Events List

## Endpoint

- Method: POST
- Path: `/CD2B5156`
- Query:
  - `fetchOnline` (boolean)

## Response (relevant fields)

The response contains separate lists for upcoming events and (new) past events.

- `nowList`: Event[]
- `todayList`: Event[]
- `tomorrowList`: Event[]
- `reminderList`: Event[]
- `pastEventList`: Event[] (new)

## Event shape (subset used by UI)

- `id`: string
- `subject?`: string
- `description?`: string
- `start?`: date/time
- `end?`: date/time
- `location?`: string
- `onlinemeetinglink?`: string
- `eventAttendees`: EventAttendee[]

## Notes

- UI should treat missing/empty lists as empty arrays.
