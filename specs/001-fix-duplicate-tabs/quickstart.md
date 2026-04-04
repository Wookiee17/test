# Quickstart: Fix Duplicate Tabs on Entity Card Click

**Date**: 2026-04-03

## The Only File to Change

`src/components/tabs/TabManager.tsx`

## Fix 1 — Meeting Tab useEffect (lines ~239-288)

**Problem**: `tabs` and `activeTabId` in the dependency array cause the effect to re-run every time a nested tab is added, resetting all tabs.

**Change the `openMeetingTab` inner function to use a functional updater**:

```typescript
// BEFORE
setTabs([newTab]);
setActiveTabId(meetingTabId);

// AFTER — use functional updater so we don't need `tabs` in deps
setTabs(prev => {
  if (prev.some(t => t.id === meetingTabId)) return prev;  // already exists, no-op
  return [newTab];  // new meeting: reset to just this tab
});
setActiveTabId(meetingTabId);
```

**Remove `tabs` and `activeTabId` from the dependency array**:

```typescript
// BEFORE
}, [activeTabId, location.pathname, selectedMeeting, tabs]);

// AFTER
}, [location.pathname, selectedMeeting]);
```

The `prevMeetingIdRef` guard already prevents re-initialization for the same meeting. With `tabs` removed from deps, the effect no longer fires when nested tabs are added.

---

## Fix 2 — Nested Route useEffect (lines ~292-349)

**Problem**: `tabs` in the dependency array + stale `tabs.some()` read causes a race condition when `handleContactClick` adds a tab AND navigates simultaneously.

**Change the tab existence checks to use functional updaters**:

```typescript
// Contact tab case — BEFORE
const exists = tabs.some((t) => t.id === contactTabId);
if (!exists) {
  setTabs((prevTabs) => [...prevTabs, newTab]);
}
setActiveTabId(contactTabId);

// AFTER — merge check + add into one atomic functional updater
setTabs(prev => prev.some(t => t.id === contactTabId) ? prev : [...prev, newTab]);
setActiveTabId(contactTabId);
```

```typescript
// Company tab case — BEFORE
const exists = tabs.some((t) => t.id === companyTabId);
if (!exists) {
  setTabs((prevTabs) => [...prevTabs, newTab]);
}
setActiveTabId(companyTabId);

// AFTER
setTabs(prev => prev.some(t => t.id === companyTabId) ? prev : [...prev, newTab]);
setActiveTabId(companyTabId);
```

**Remove `tabs` from the dependency array**:

```typescript
// BEFORE
}, [meetingRouteContext.isMeetingRoute, meetingRouteContext.meetingId,
    meetingRouteContext.nestedId, meetingRouteContext.nestedType, tabs]);

// AFTER
}, [meetingRouteContext.isMeetingRoute, meetingRouteContext.meetingId,
    meetingRouteContext.nestedId, meetingRouteContext.nestedType]);
```

---

## Manual Test Scenarios

### Test 1 — Meeting page, contact card (P1 bug)
1. Open a meeting
2. Click a contact card → should open 1 contact tab
3. Click the same contact card again → tab count stays at 2 (meeting + contact), existing contact tab activates

### Test 2 — Meeting page, meeting card (P1 bug)
1. Open a meeting
2. Click a related meeting card → should open 1 new meeting tab
3. Click the same meeting card again → no duplicate, existing tab activates

### Test 3 — Deal page, contact card (regression check)
1. Open a deal
2. Click a contact in Key Personnel → contact tab opens
3. Click the same contact again → no duplicate

### Test 4 — Company page, contact card (regression check)
1. Open a company
2. Click a person in Key Personnel → contact tab opens
3. Click same person again → no duplicate

### Test 5 — Tab close and switch (regression check)
1. Open meeting + click contact (2 tabs)
2. Close contact tab → meeting tab activates
3. Close meeting tab → tab bar disappears or "No tabs open" state shown

### Test 6 — Multiple different contacts (regression check)
1. Open a meeting
2. Click contact A → tab opens
3. Click contact B → 2nd contact tab opens (different tab, not duplicate)
4. Total: 3 tabs (meeting, contact A, contact B)
