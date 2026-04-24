# Research: Meeting Media Card

**Phase**: 0 — Outline & Research
**Date**: 2026-04-24

## Findings

### 1. API Endpoint: A7F2C913

**Decision**: Use `GET {MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID={meetingId}` with `authToken` header — consistent with the existing `41CD5091` summary endpoint pattern already used in `useMeetingCache.ts`.

**Rationale**: Same base URL, same auth pattern. No new infrastructure needed.

**Expected response shape** (inferred from user description and API pattern):
```json
{
  "transcriptUrl": "https://...",
  "audioUrl": "https://...",
  "videoUrl": "https://...",
  "status": "ready"
}
```
Status values: `"ready"` | `"processing"` | `"unavailable"`

**Alternatives considered**: Extending the existing `41CD5091` endpoint — rejected because the endpoints have different responsibilities and the user explicitly provided a separate endpoint ID.

---

### 2. HTML5 Streaming Video/Audio

**Decision**: Use native `<video>` and `<audio>` elements with `controls` attribute and `preload="metadata"`.

**Rationale**:
- No external library needed — browsers natively support HTTP range requests for streaming
- `preload="metadata"` loads only metadata (duration, dimensions) on mount, reducing bandwidth
- `<video controls src={videoUrl}>` gives the user play/pause/scrub/volume/fullscreen
- Works in Chrome, Firefox, and Safari without polyfills

**Alternatives considered**:
- React Player / Video.js — rejected (adds bundle size; overkill for a simple player)
- Plyr — rejected (same reason)

---

### 3. Expand/Collapse Pattern

**Decision**: Inline expand/collapse using `useState(expanded)` — no Dialog/Modal.

**Rationale**:
- Keeping the player inline (rather than in a Dialog) matches the Grain-inspired UX in the screenshot
- Uses `overflow-hidden` + conditional height/opacity for smooth collapse
- When collapsed, `<video>` and `<audio>` elements are unmounted to stop playback automatically

**Alternatives considered**:
- shadcn/ui Dialog — rejected (takes over full screen; too heavyweight for inline preview)
- Accordion — rejected (shadcn Accordion has fixed animation timing that's harder to style)

---

### 4. Theme (Light/Dark Mode)

**Decision**: Use Tailwind CSS design tokens: `bg-card`, `border-input`, `text-foreground`, `text-muted-foreground`, `hover:border-teams-icon-DEFAULT`. These are the same tokens used in `MeetingSummaryCard.tsx`.

**Rationale**: Zero custom CSS needed; tokens resolve automatically based on the active theme class on `<html>`.

---

### 5. Loading / Error State

**Decision**: Show shadcn/ui `<Skeleton>` components during loading (2 rows). On error, show a muted inline message — no toast, no crash.

**Rationale**: Consistent with loading patterns in existing meeting cards (`MeetingSummaryCard`, `PlaybookAnswersCard`).

---

### 6. Where in MeetingDetail to Insert

**Decision**: Insert `<MeetingMediaCard>` in the column 1 (`lg:col-span-2`) `space-y-4` div, between the Agenda card and the `MeetingSummaryCard`, wrapped in `<div className="break-inside-avoid mb-4">`.

**Rationale**: Media content is contextual to the meeting and should appear early, before the AI summary. The `break-inside-avoid` wrapper prevents the masonry grid from splitting the card.

---

## Summary of Decisions

| Topic | Decision |
|-------|----------|
| API fetch method | GET with authToken header, same as 41CD5091 pattern |
| Video/audio player | Native HTML5 `<video>` / `<audio>` with controls |
| Expand behavior | Inline toggle — unmount elements on collapse to stop playback |
| Theme support | Tailwind design tokens (bg-card, border-input, etc.) |
| Loading state | shadcn/ui Skeleton (2 rows) |
| Error state | Inline muted message, no toast |
| Placement in MeetingDetail | Col 1, above MeetingSummaryCard |
