# Data Model: Meeting List Past & Upcoming Accordions

## Entities

### Meeting List Response

Represents the API payload used to render the meeting list page.

- Attributes:
  - Upcoming meeting collections (existing): `nowList`, `todayList`, `tomorrowList`, `reminderList`
  - Past meeting collection (new): `pastEventList`

### Event

Represents a single calendar event returned by the API.

- Key attributes (as used by UI):
  - `id` (identifier)
  - `subject` (title)
  - `start`, `end` (time range)
  - `description`
  - `location`
  - `onlinemeetinglink`
  - `eventAttendees` (list)

### MeetingModel

UI-friendly representation of an Event.

- Key attributes (as used by UI):
  - `id`
  - `subject`
  - `starttime`, `endtime` (ISO strings)
  - `description`
  - `attendees[]`

## Validation / Assumptions

- `pastEventList` may be missing or empty; UI must handle both safely.
- Event objects may have optional fields missing; UI must remain stable.
