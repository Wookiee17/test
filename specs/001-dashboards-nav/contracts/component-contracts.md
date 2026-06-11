# Component Contracts: Dashboards Sidebar Navigation Entry

This feature is a purely internal frontend change. There are no external API contracts. Component contracts are documented here to define the interface between the new components and their callers.

---

## DashboardsLandingPage

**File**: `src/components/dashboard/DashboardsLandingPage.tsx`  
**Caller**: `src/pages/Dashboard.tsx` (when `selectedMenu === "dashboards"` and `selectedDashboard === null`)

```typescript
interface DashboardsLandingPageProps {
  onSelect: (id: string) => void;
}
```

**Behaviour**:
- Renders a 2–3 column responsive card grid of the 6 dashboard entries from `DASHBOARD_REGISTRY`.
- Each card shows: large icon, title, description.
- Clicking a card calls `onSelect(id)` with the dashboard's ID string.
- Never calls any API. Renders instantly (no loading state).

**Error states**: None — static content only.

---

## Sidebar.tsx normalization change

**File**: `src/components/Sidebar.tsx`  
**Change type**: Deletion of two normalization lines.

Before (lines 235 and 275):
```typescript
if (normalizedKey === "dashboards" || normalizedKey === "home") normalizedKey = "dashboard";
// and similarly in onClick handler
if (normalized === "dashboards" || normalized === "home") normalized = "dashboard";
```

After:
```typescript
if (normalizedKey === "home") normalizedKey = "dashboard";
// and
if (normalized === "home") normalized = "dashboard";
```

**Effect**: `"dashboards"` menu key is now passed through as-is to `setSelectedMenu`, making it `selectedMenu === "dashboards"` rather than `selectedMenu === "dashboard"`.

---

## Dashboard.tsx — new "dashboards" branch

**File**: `src/pages/Dashboard.tsx`  
**Change type**: Addition of a new conditional branch alongside existing `selectedMenu === "dashboard"` branch.

New branch renders:
- If `selectedDashboard === null` → `<DashboardsLandingPage onSelect={(id) => setSelectedDashboard(id)} />`
- If `selectedDashboard !== null` → breadcrumb + the matching dashboard component (same components already rendered via `dashboardsSubTab` switch in Amit-training)

`selectedDashboard` is reset to `null` whenever `selectedMenu` changes away from `"dashboards"`.
