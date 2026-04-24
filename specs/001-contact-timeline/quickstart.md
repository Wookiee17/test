# Quickstart: Contact Unified Timeline Feed

**Branch**: `001-contact-timeline` | **Date**: 2026-04-10

---

## What's Being Built

A unified activity timeline card on the contact detail page that replaces 3 separate cards (`InteractionHistoryCard`, `ContactEmailsCard`, `ContactPastMeetingsCard`) with a single scrollable feed showing all interaction types merged by timestamp.

---

## File Map

### New Files to Create

| File | Purpose |
|------|---------|
| `src/components/contact/cards/ContactTimelineFeed.tsx` | Main container — manages state, renders feed |
| `src/components/contact/timeline/TimelineEmailCard.tsx` | Compact email row |
| `src/components/contact/timeline/TimelineMeetingCard.tsx` | Compact meeting row |
| `src/components/contact/timeline/TimelineInteractionItem.tsx` | DM/call/voice/video note row |
| `src/components/contact/timeline/TimelineUpcomingSeparator.tsx` | Dotted "Upcoming" divider |
| `src/components/contact/timeline/TimelineSkeletonRows.tsx` | Skeleton loading rows |
| `src/components/contact/hooks/useContactTimelineData.ts` | Data hook — fetches + merges 3 sources |

### Files to Modify

| File | Change |
|------|--------|
| `src/components/contact/ContactTabularView.tsx` | Remove 3 old cards, add `ContactTimelineFeed`, reposition DMs |

### Files to Remove (as standalone masonry cards — not deleted, just no longer rendered directly)

| File | Action |
|------|--------|
| `src/components/contact/cards/InteractionHistoryCard.tsx` | Remove all render sites; component can be kept as dead code or deleted |
| `src/components/contact/cards/ContactEmailsCard.tsx` | Remove standalone masonry render sites; internal email dialog logic reused |
| `src/components/contact/cards/ContactPastMeetingsCard.tsx` | Remove standalone masonry render sites; meeting popup reused |

---

## Build Order (dependency-ordered)

```
1. useContactTimelineData.ts          ← no React dependencies; pure data hook
2. TimelineSkeletonRows.tsx           ← no data dependencies; pure UI
3. TimelineInteractionItem.tsx        ← depends on InteractionPayload type
4. TimelineEmailCard.tsx              ← depends on EmailPayload type + email dialog
5. TimelineMeetingCard.tsx            ← depends on MeetingPayload type + MeetingDetailsPopup
6. TimelineUpcomingSeparator.tsx      ← no dependencies; pure UI
7. ContactTimelineFeed.tsx            ← depends on all above
8. ContactTabularView.tsx (modify)    ← depends on ContactTimelineFeed being ready
```

---

## Key Patterns to Follow

### 1. IndexedDB caching (for emails and meetings)

```typescript
const { data, isLoading } = useContactCardData<EmailsCacheData>({
  contactId: contactEmail,          // emails keyed by email address
  cardType: "emails",
  enabled: !!contactEmail,
  fetchFn: async (signal) => {
    const res = await fetch(`${config.apiBaseUrl}/F9F0A1B2?contactEmail=${contactEmail}&page=1&pageSize=20`, {
      headers: { authtoken: localStorage.getItem("authToken") || "" },
      signal,
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },
});
```

### 2. Direct fetch (for interaction history — no IndexedDB caching needed)

```typescript
const res = await fetch(`${config.apiBaseUrl}/1F26265E/${contactId}`, {
  headers: { accept: "application/json", authToken: localStorage.getItem("authToken") || "" },
  signal,
});
```

### 3. WebSocket refresh

```typescript
const { } = useWebSocket({
  onContactUpdated: (contactId: string) => {
    if (contactId === props.contactId) {
      setReloadToken(t => t + 1); // triggers useEffect re-fetch
    }
  },
});
```

### 4. Feed height pattern (fills tab content area)

```tsx
// ContactTimelineFeed.tsx outer wrapper:
<Card className="flex flex-col h-full">
  <CardHeader>...</CardHeader>
  <CardContent className="flex-1 min-h-0 overflow-y-auto p-0">
    {/* feed items */}
  </CardContent>
</Card>
```

### 5. Upcoming separator (conditional render)

```tsx
{upcomingItems.length > 0 && (
  <>
    {upcomingItems.map(item => renderItem(item))}
    <TimelineUpcomingSeparator />
  </>
)}
{pastItems.map(item => renderItem(item))}
```

### 6. Item type routing

```tsx
function renderItem(item: TimelineActivityItem) {
  switch (item.type) {
    case 'email-card':
      return <TimelineEmailCard key={item.id} email={item.payload as EmailPayload} onOpen={setSelectedEmail} />;
    case 'meeting-card':
      return <TimelineMeetingCard key={item.id} meeting={item.payload as MeetingPayload} onOpen={setSelectedMeeting} />;
    case 'interaction':
    default:
      return <TimelineInteractionItem key={item.id} item={item.payload as InteractionPayload} timestamp={item.timestamp} />;
  }
}
```

### 7. ContactTabularView integration (replace old cards)

```tsx
// Replace all InteractionHistoryCard render sites with:
{contactCards.some(c => c.name === "Interaction History") && selectedContactId && (
  <ContactTimelineFeed
    contactId={selectedContactId}
    contactEmail={contactData?.data?.email || email}
    outreachCooldown={outreachCooldown}
  />
)}

// Remove all ContactEmailsCard and ContactPastMeetingsCard render sites
// Remove showTimeline state variable
```

---

## Test Scenarios

### Manual Test Checklist

- [ ] Contact with emails + meetings + calls shows all in one feed
- [ ] Feed sorted newest-first (check timestamps)
- [ ] Email card shows direction (sent/received), subject, sender, date
- [ ] Clicking email card opens full email detail dialog
- [ ] Meeting card shows title, date, attendee count
- [ ] Clicking meeting card opens MeetingDetailsPopup
- [ ] DMs card appears at top of right-side masonry columns (not in timeline)
- [ ] No InteractionHistoryCard or toggle slider visible anywhere
- [ ] Skeleton rows appear on first load (no cache)
- [ ] Cached data shows immediately on revisit
- [ ] Empty state shown when contact has no activity
- [ ] Partial failure: email API down → meetings still show
- [ ] Partial failure: meetings API down → emails still show
- [ ] Upcoming separator hidden when no upcoming meetings
- [ ] Feed fills full tab height without overflow
- [ ] Mobile layout: full-width, cards readable
- [ ] New interaction (via WebSocket) appears without page refresh

### Upcoming Zone Test (with mock data)

To test upcoming zone before API is available, temporarily inject mock data in `useContactTimelineData`:

```typescript
// Temporary mock — remove when real API integrated
const mockUpcomingMeeting: TimelineActivityItem = {
  id: 'upcoming-test-1',
  type: 'upcoming-meeting',
  timestamp: new Date(Date.now() + 86400000).toISOString(), // tomorrow
  isPast: false,
  payload: { subject: 'Test Upcoming Meeting', attendeeCount: 3, isOnline: true } as any,
};
```

---

## Config: Card Name Registration

The new `ContactTimelineFeed` reuses the existing `"Interaction History"` card config name so admin settings are not broken:

```typescript
// In ContactTabularView — gate check (unchanged from old card):
contactCards.some(c => c.name === "Interaction History")
```

No admin config migration needed.
