# Quickstart: Frontend Analytics Integration with ClickHouse

**Feature**: `1882-nextjs-analytics-integration`
**Date**: 2026-02-25

## Prerequisites

- Steps 1–8 of `src/clickhouseGuide.md` are complete (ClickHouse running, .NET Core backend with `/api/analytics/events` endpoint deployed)
- The `.NET Core` backend is accessible at the URL configured in `VITE_API_BASE_URL`
- A valid `authToken` exists in localStorage (user is logged in)

## Files to Create

### 1. `src/lib/clickhouseAnalytics.ts`

The core analytics client. Handles event queuing, batching, session management, device detection, and delivery. Exported as a singleton instance.

**Key API surface**:
```typescript
// Track any event
analytics.track(eventName: string, category: string, properties?: Record<string, any>): void

// Convenience methods
analytics.pageView(): void
analytics.featureUsed(feature: string, action: string, extra?: Record<string, any>): void
analytics.buttonClick(buttonId: string, context?: string): void

// Lifecycle
analytics.destroy(): void
```

### 2. `src/components/providers/ClickHouseAnalyticsProvider.tsx`

React provider component that initializes the analytics client on mount and cleans up on unmount. Does not provide React context — the singleton is imported directly where needed.

## Files to Modify

### 3. `src/components/analytics/PageViewTracker.tsx`

Add a call to `analytics.pageView()` alongside the existing Clarity and unified analytics tracking. The ClickHouse page view fires on every `location` change, same as existing trackers.

### 4. `src/App.tsx`

Add `<ClickHouseAnalyticsProvider>` to the provider chain. Recommended position: after `<ClarityProvider>`, before `<ThemeProvider>`.

## Usage Examples

### Track a feature interaction in a component

```typescript
import { analytics } from '@/lib/clickhouseAnalytics';

function ContactsPage() {
  const handleExport = () => {
    analytics.featureUsed('contacts', 'export', { format: 'csv' });
    // ... actual export logic
  };

  return <button onClick={handleExport}>Export</button>;
}
```

### Track a button click

```typescript
import { analytics } from '@/lib/clickhouseAnalytics';

function MeetingCard({ meetingId }: { meetingId: string }) {
  const handleJoin = () => {
    analytics.buttonClick('join-meeting', `meeting-${meetingId}`);
    // ... join logic
  };

  return <button onClick={handleJoin}>Join Meeting</button>;
}
```

## Verification

1. Open browser DevTools → Network tab
2. Navigate between pages — observe batched POST requests to `/api/analytics/events` every 5 seconds (or immediately when 20+ events queue up)
3. Check request payload contains `eventName: "page_view"` with correct `pageUrl` and `sessionId`
4. Close the tab — verify a final flush request is sent (look for fetch with `keepalive` or sendBeacon)
5. Check ClickHouse: `SELECT * FROM analytics.events ORDER BY event_time DESC LIMIT 10`
