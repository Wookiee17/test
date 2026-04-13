# UI Component Contracts: Contact Unified Timeline Feed

**Branch**: `001-contact-timeline` | **Date**: 2026-04-10

---

## ContactTimelineFeed

**Location**: `src/components/contact/cards/ContactTimelineFeed.tsx`

**Contract**:
- MUST accept `contactId: string` (required)
- MUST accept `contactEmail?: string` (optional — enables email + meeting fetch)
- MUST accept `outreachCooldown?: string` (optional — passed through)
- MUST fill full height of its masonry column container (`h-full flex flex-col`)
- MUST show skeleton rows when loading with no cache
- MUST show empty state when no activity from any source
- MUST render upcoming items above separator, past items below
- MUST hide separator when no upcoming items

---

## TimelineEmailCard

**Location**: `src/components/contact/timeline/TimelineEmailCard.tsx`

**Contract**:
- MUST accept `email: EmailPayload` (required)
- MUST accept `onOpen: (raw: RawEmail) => void` (required)
- MUST display: direction badge, subject (max 60 chars), sender, relative date
- MUST show reply count badge when `replyCount > 0`
- MUST NOT render email body inline
- MUST call `onOpen` on click

---

## TimelineMeetingCard

**Location**: `src/components/contact/timeline/TimelineMeetingCard.tsx`

**Contract**:
- MUST accept `meeting: MeetingPayload` (required)
- MUST accept `onOpen: (raw: Meeting) => void` (required)
- MUST display: title (truncated), date, attendee count
- MUST show "Online" badge when `meeting.isOnline === true`
- MUST NOT render attendee list or notes inline
- MUST call `onOpen` on click

---

## TimelineInteractionItem

**Location**: `src/components/contact/timeline/TimelineInteractionItem.tsx`

**Contract**:
- MUST accept `item: InteractionPayload` (required)
- MUST accept `timestamp: string` (required)
- MUST display: type icon, activity label, relative timestamp
- Color by type: email=#EF4444, meeting=#8B5CF6, dm=#06B6D4, call=#EC4899, voice=#10B981, video=#F59E0B
- Is NOT clickable (no detail view for interaction history items)

---

## TimelineUpcomingSeparator

**Location**: `src/components/contact/timeline/TimelineUpcomingSeparator.tsx`

**Contract**:
- No required props
- MUST render a dotted horizontal line with centered "Upcoming" text label
- MUST use `border-dashed` Tailwind class for dotted appearance
- Is purely presentational — no interaction

---

## TimelineSkeletonRows

**Location**: `src/components/contact/timeline/TimelineSkeletonRows.tsx`

**Contract**:
- MUST accept `count?: number` (optional, default 5)
- Each row: icon circle placeholder + two text bar placeholders
- MUST use `animate-pulse` for loading animation
- Consistent with existing project skeleton pattern
