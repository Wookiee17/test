# Quickstart: Dashboards Sidebar Navigation Entry

## What this feature changes

Three files touched, one file created. No new dependencies, no API changes.

| Change | File | Type |
|--------|------|------|
| Remove `"dashboards"` → `"dashboard"` normalization | `src/components/Sidebar.tsx` | Modify (2 lines deleted) |
| Create landing page card grid component | `src/components/dashboard/DashboardsLandingPage.tsx` | New file |
| Add `selectedMenu === "dashboards"` branch + breadcrumb | `src/pages/Dashboard.tsx` | Modify |

---

## Mental model

```
Sidebar click "Dashboards"
  └─ setSelectedMenu("dashboards")          ← Sidebar.tsx stops remapping to "dashboard"
       └─ Dashboard.tsx renders Dashboards section
            ├─ selectedDashboard === null   → <DashboardsLandingPage onSelect={setSelectedDashboard} />
            └─ selectedDashboard !== null   → breadcrumb + dashboard component
```

---

## Dev setup

```bash
git checkout 001-dashboards-nav
npm run dev
```

Navigate to the sidebar in the running app. If the backend returns "Dashboards" in the menu groups, the icon will appear. If not visible (local dev without backend), add a temporary hardcoded menu item for testing.

---

## Key files to read before implementing

1. `src/components/Sidebar.tsx` lines ~230–280 — normalization logic being removed
2. `src/pages/Dashboard.tsx` lines ~11150–11165 — existing `selectedMenu === "dashboard"` branch to model the new branch after
3. `src/pages/Dashboard.tsx` lines ~9620–9660 — existing `dashboardsSubTab` switch (Amit-training) — the dashboard components to reuse
4. `src/components/dashboard/DashboardView.tsx` — the current "dashboard" landing component (for visual reference)

---

## Implementation order

1. **Sidebar.tsx** — remove 2 normalization lines (5 minutes)
2. **DashboardsLandingPage.tsx** — create landing page with DASHBOARD_REGISTRY (30–45 minutes)
3. **Dashboard.tsx** — add `selectedMenu === "dashboards"` branch, wire up state, add breadcrumb (30–45 minutes)
4. **Manual test** — click sidebar → landing → card → breadcrumb back (5 minutes)
