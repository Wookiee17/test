# Quickstart: Meeting Media Card

## Overview

`MeetingMediaCard` is a self-contained React component that:
1. Fetches transcript/audio/video URLs for a meeting from the A7F2C913 endpoint
2. Displays a compact card with a transcript link and a recording row
3. Expands inline to show native video and audio players on demand

## Files Changed

| File | Change |
|------|--------|
| `src/components/meetings/MeetingMediaCard.tsx` | **NEW** — the media card component |
| `src/components/meetings/MeetingDetail.tsx` | **MODIFIED** — import and render the card |

## Component Usage

```tsx
// In MeetingDetail.tsx
import { MeetingMediaCard } from "./MeetingMediaCard";

// Inside the grid layout (col 1, above MeetingSummaryCard)
<div className="break-inside-avoid mb-4">
  <MeetingMediaCard meetingId={id} />
</div>
```

The component accepts only `meetingId` and handles all fetching/state internally.

## API Endpoint

```
GET {MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID={meetingId}
Headers: authToken, accept: application/json
```

See [contracts/api-contract.md](contracts/api-contract.md) for full spec.

## UI States

| State | What the user sees |
|-------|--------------------|
| Loading | Skeleton rows for transcript and recording |
| Ready (status: "ready") | Transcript link + recording expand button |
| Processing | Both rows show "Processing" badge |
| Unavailable / null URLs | Both rows show "Not available" |
| Error | Muted error message, no crash |
| Expanded | Inline panel with video + audio players |

## Theme Support

Uses Tailwind design tokens only:
- `bg-card`, `border-input`, `text-foreground`, `text-muted-foreground`
- `hover:border-teams-icon-DEFAULT` (consistent with other meeting cards)
- `dark:` variants handled automatically by the app's theme class

## Dev Notes

- `<video>` and `<audio>` are unmounted when panel collapses → playback stops automatically
- `preload="metadata"` on both players — only loads duration info, not the full file
- No IndexedDB caching — fresh API fetch on every page load (signed URLs may expire)
