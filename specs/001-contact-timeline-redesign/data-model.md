# Data Model: Contact Timeline Redesign

No data model changes. This is a purely visual redesign of existing UI components.

## Existing Types (unchanged)

- `InteractionPayload` — carries `interactionType`, `activityText`, `providerId`, `isManual`, `activityId`, `raw`
- `EmailPayload` — carries `direction`, `subject`, `from`, `receivedAt`, `providerId`
- `MeetingPayload` — carries `subject`, `start`, `end`, `isOnline`, `attendeeCount`, `providerId`
- `TimelineActivityItem` — carries `type`, `timestamp`, `isPast`, `payload`

## Visual Helpers Added (component-internal, no type changes)

- `getMarkerStyle(type, isPast, interactionType)` — returns inline style object for the 32px disk
- `getDirectionBadge(interactionType, direction)` — returns `'out' | 'in' | null`
- Summary text extraction per type (email subject, meeting subject, interaction text)
