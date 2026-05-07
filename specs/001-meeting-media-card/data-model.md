# Data Model: Meeting Media Card

**Phase**: 1 — Design & Contracts
**Date**: 2026-04-24

## Entities

### MeetingMediaStatus

Represents the processing state of the meeting recording artifacts.

```typescript
type MeetingMediaStatus = "ready" | "processing" | "unavailable";
```

| Value | Meaning | UI Behavior |
|-------|---------|-------------|
| `"ready"` | All requested artifacts are available | Show links / expand button |
| `"processing"` | Recording/transcript still being processed | Show "Processing" badge |
| `"unavailable"` | No recording was captured or it failed | Show "Not available" text |

---

### MeetingMediaData

Represents the response from the `A7F2C913` API endpoint.

```typescript
interface MeetingMediaData {
  transcriptUrl: string | null;
  audioUrl: string | null;
  videoUrl: string | null;
  status: MeetingMediaStatus;
}
```

| Field | Type | Description |
|-------|------|-------------|
| `transcriptUrl` | `string \| null` | Signed URL to the meeting transcript (external link) |
| `audioUrl` | `string \| null` | Signed streaming URL to the meeting audio recording |
| `videoUrl` | `string \| null` | Signed streaming URL to the meeting video recording |
| `status` | `MeetingMediaStatus` | Overall state of recording artifacts |

**Validation rules**:
- When `status === "ready"`, at least one of `transcriptUrl`, `audioUrl`, or `videoUrl` SHOULD be non-null
- When `status === "processing"` or `"unavailable"`, all URLs MAY be null
- Frontend treats each URL independently — a null URL means "not available for that artifact"

---

### MeetingMediaCardProps (Component Interface)

```typescript
interface MeetingMediaCardProps {
  meetingId: string | undefined;
}
```

The component fetches its own data internally using `meetingId`.

---

## State Transitions

```
Initial → Loading (fetching from API)
Loading → Ready      (status: "ready", URLs present)
Loading → Processing (status: "processing")
Loading → Unavailable (status: "unavailable" or all URLs null)
Loading → Error      (network failure, non-200 response)
Ready   → Expanded   (user clicks expand button)
Expanded → Ready     (user clicks collapse button)
```

## Notes

- `MeetingMediaData` is not persisted in IndexedDB — fresh fetch on each page load
- Audio/video URLs are signed and may have short TTLs — do not cache
- The `status` field drives the primary UI state; individual URL nullability drives per-row display
