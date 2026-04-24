# Data Model: Fix Duplicate Tabs on Entity Card Click

**Date**: 2026-04-03

## Tab State Model

The tab system is entirely in-memory React state inside `TabManager.tsx`. No persistent data model changes required.

### Tab Interface (existing, unchanged)

```typescript
interface Tab {
  id: string;        // Namespaced: "contact-{id}", "company-{id}", "deal-{id}", "meeting-{id}", "dealHealth-{id}"
  title: string;
  type: 'deal' | 'dealHealth' | 'company' | 'contact' | 'meeting' | 'other';
  data: Record<string, unknown>;
  icon?: React.ReactNode;
}
```

**Invariant (must hold after fix)**: No two tabs in `tabs[]` may share the same `id`. The `id` uniquely identifies an entity tab.

### State Variables (existing, unchanged)

```typescript
const [tabs, setTabs] = useState<Tab[]>([]);
const [activeTabId, setActiveTabId] = useState<string | null>(null);
```

### Refs (existing, unchanged)

```typescript
const prevMeetingIdRef = React.useRef<string | null>(null);  // guards meeting re-initialization
const prevDealIdRef = React.useRef<string | null>(null);
const prevContactIdRef = React.useRef<string | null>(null);
const prevCompanyIdRef = React.useRef<string | null>(null);
```

## State Transitions

### Before Fix (broken)

```
User clicks contact card
  → handleContactClick() → setTabs([...prev, contactTab])   (tabs = [meeting, contact])
  → navigate() changes URL
  → meetingRouteContext changes → nested route useEffect fires
    → tabs.some() reads stale tabs (= [meeting])             ← STALE READ
    → exists = false
    → setTabs([...prev, contactTab])                         ← DUPLICATE ADDED
  → tabs changes → meeting useEffect fires
    → setTabs([meetingTab])                                  ← WIPES NESTED TABS
```

### After Fix (correct)

```
User clicks contact card
  → handleContactClick() → setTabs(prev => [...prev, contactTab])  (tabs = [meeting, contact])
  → navigate() changes URL
  → meetingRouteContext changes → nested route useEffect fires
    → setTabs(prev => prev.some(t => t.id === contactTabId) ? prev : [...prev, contactTab])
    → prev = [meeting, contact] → contact already exists → NO-OP ✅
  → tabs changes → meeting useEffect fires
    → setTabs(prev => prev.some(t => t.id === meetingTabId) ? prev : [meetingTab])
    → prev = [meeting, contact] → meeting tab exists → NO-OP ✅
```

## No API / Database Changes

This fix has no backend impact. All changes are frontend tab state management only.
