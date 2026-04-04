# Research: Fix Duplicate Tabs on Entity Card Click

**Date**: 2026-04-03

## Decision 1: Root Cause of Duplicate Tabs

**Decision**: Two independent race conditions in `TabManager.tsx` cause duplicate tabs.

**Rationale**: Code analysis of [TabManager.tsx](../../src/components/tabs/TabManager.tsx) reveals:

### Race Condition A — Meeting `useEffect` dependency on `tabs` (lines 239-288)

```typescript
// PROBLEM: tabs and activeTabId are in the dependency array
useEffect(() => {
  ...
  setTabs([newTab]);  // ← Resets ALL tabs every time tabs changes
  ...
}, [activeTabId, location.pathname, selectedMeeting, tabs]);  // ← tabs here is the bug
```

When a user clicks a contact card inside a Meeting page:
1. `handleContactClick` calls `setTabs(prev => [...prev, contactTab])` — adds contact tab ✅
2. `tabs` state changes (now has 2 tabs)
3. The meeting `useEffect` fires again because `tabs` is in its dependency array
4. It finds `prevMeetingIdRef.current === meetingId` AND the existing tab check can pass or fail depending on timing
5. If it doesn't short-circuit, it calls `setTabs([meetingTab])` — resets to 1 tab ❌
6. OR the short-circuit fires for the meeting tab but the effect somehow runs again — adding 2nd contact tab

### Race Condition B — Nested route `useEffect` with stale `tabs` (lines 292-349)

```typescript
// PROBLEM: tabs is in dependency array but also read stale inside
useEffect(() => {
  const exists = tabs.some((t) => t.id === contactTabId);  // reads stale tabs
  if (!exists) {
    setTabs((prevTabs) => [...prevTabs, newTab]);  // may add duplicate
  }
  ...
}, [meetingRouteContext.isMeetingRoute, meetingRouteContext.meetingId,
    meetingRouteContext.nestedId, meetingRouteContext.nestedType, tabs]);  // tabs here too
```

When `handleContactClick` navigates to `/m/{id}/c/{contactId}`:
1. Click handler adds contact tab via `setTabs(prev => [...prev, contactTab])`
2. Navigation changes `location.pathname` → `meetingRouteContext` updates
3. `tabs` also changed (step 1), so the nested route `useEffect` fires
4. `tabs.some()` reads the tabs state from BEFORE step 1 (closure captures old value)
5. Reports `exists = false` → adds another contact tab = DUPLICATE ❌

**Alternatives considered**:
- Debouncing tab additions — too complex, doesn't address root cause
- Moving tab state to a Context/Zustand — large architectural change, out of scope
- Adding a deduplication step in `setTabs` — would mask the bug rather than fix it

---

## Decision 2: Fix Strategy — Remove `tabs` from `useEffect` Dependencies

**Decision**: Use `setTabs` functional updater pattern to read current tabs state without needing `tabs` in the dependency array.

**Rationale**:

React's functional updater `setTabs(prev => ...)` always receives the **current** state at the time the update runs, not the stale closure value. This eliminates the need for `tabs` as a dependency while still accessing up-to-date tab data.

```typescript
// BEFORE (stale read):
const exists = tabs.some(t => t.id === tabId);
if (!exists) setTabs(prev => [...prev, newTab]);

// AFTER (always fresh):
setTabs(prev => prev.some(t => t.id === tabId) ? prev : [...prev, newTab]);
```

For the meeting initialization effect, use `prevMeetingIdRef` (already exists) more strictly to prevent re-initialization when the same meeting is selected:

```typescript
// Guard: if this exact meeting tab is already in tabs, do nothing
setTabs(prev => {
  if (prev.some(t => t.id === meetingTabId)) return prev;  // no-op
  return [newTab];  // only reset when genuinely new meeting
});
```

**Alternatives considered**:
- Using a separate `tabsRef` to track tabs without triggering effects — works but adds complexity
- Restructuring effects into a single combined effect — reduces clarity

---

## Decision 3: Scope Limit — Single File Only

**Decision**: All changes confined to `src/components/tabs/TabManager.tsx`. No changes to wrapper components, page components, or API layer.

**Rationale**: The bug is entirely within TabManager's internal state management. Wrapper components (`MeetingTabWrapper.tsx`, etc.) simply pass props and callbacks — they don't manage tab state themselves. The fix is surgical.
