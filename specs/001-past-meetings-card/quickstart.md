# Quickstart: Add Past Meetings Card to Meeting Detail Page

## Overview

This is a minimal, focused change. The entire implementation is:
1. Add one import to `MeetingDetail.tsx`
2. Add the card in two locations in `MeetingDetail.tsx`

**No new files. No new components. No API changes.**

---

## File to Modify

`src/components/meetings/MeetingDetail.tsx`

---

## Step 1: Add Import

At the top of `MeetingDetail.tsx`, alongside the other card imports (around line 72-75):

```tsx
import PastMeetingsCard from "@/components/cards/PastMeetingsCard";
```

---

## Step 2: Location A — Standard View (around line 3228)

After the `SoundBitesCard` block, add:

```tsx
{meetingCards &&
  meetingCards.some((card) => card.name === "Past Meetings") &&
  companies[0]?.domain && (
    <PastMeetingsCard domain={companies[0].domain} />
  )}
```

> **Note**: This follows the same `meetingCards` gate pattern as `SuccessStoriesCard` and `SoundBitesCard`. The `meetingCards` check ensures the card only shows when the feature is configured for display.

**Alternative (no meetingCards gate)**:
```tsx
{companies[0]?.domain && (
  <PastMeetingsCard domain={companies[0].domain} />
)}
```

Use the alternative if there is no "Past Meetings" entry in `meetingCards` configuration on the backend.

---

## Step 3: Location B — Detail Panel (around line 4110)

After the "Success Stories" card `</div>` block (line ~4112), add:

```tsx
{/* Past Meetings Card */}
{companies[0]?.domain && (
  <div className="bg-teams-DEFAULT rounded-lg p-6 border border-teams-divider shadow-sm">
    <PastMeetingsCard domain={companies[0].domain} />
  </div>
)}
```

---

## Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Meeting with company that has a domain | Past Meetings card appears, shows up to 3 meetings |
| Meeting with company but no domain | No Past Meetings card shown |
| Meeting with no companies | No Past Meetings card shown |
| Company has domain but 0 past meetings | Card shows "No past meetings found" |
| Click a meeting in the card | MeetingDetailsPopup opens |
| Click "View All Meetings" | MeetingsModal opens with domain-filtered list |

---

## Build Verification

```bash
npx tsc --noEmit   # Zero new type errors expected
npm run build      # Build must pass cleanly
```
