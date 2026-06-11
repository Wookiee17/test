# Research: Dashboards Sidebar Navigation Entry

## Decision 1: How the sidebar "Dashboards" entry is wired

**Decision**: Remove the two lines in `Sidebar.tsx` that normalize `"dashboards"` → `"dashboard"` (lines 235 and 275). The `LayoutDashboard` icon is already mapped to "Dashboards" in `iconMap`. No new sidebar component or API change needed.

**Rationale**: The backend already returns a menu item labelled "Dashboards." The only blocker was the frontend normalization that silently collapsed it to the "dashboard" key. Removing those two lines makes "dashboards" a distinct `selectedMenu` value for free.

**Alternatives considered**: Hardcoding a static sidebar entry outside the `menuGroups` loop — rejected because it would break the existing API-driven ordering and group membership of menu items.

---

## Decision 2: Navigation model — state-based, not URL-based

**Decision**: Two-level state inside `Dashboard.tsx`:
- `selectedMenu === "dashboards"` → Dashboards section active
- `selectedDashboard: string | null` → `null` = landing page, `"pipeline-forecast"` / `"team-performance"` / etc. = individual view

`Amit-training` already declares `selectedDashboard` state (line 355). This feature formalises and uses it.

**Rationale**: Every other section in the app (Contacts, Deals, Meetings) uses state-based navigation without URL changes. Introducing React Router URLs for dashboards would be inconsistent and out of scope.

**Alternatives considered**: React Router `<Route path="/dashboards/:id">` — rejected, would require migrating all other sections or creating an inconsistent UX.

---

## Decision 3: Landing page component

**Decision**: New file `src/components/dashboard/DashboardsLandingPage.tsx`. Renders a responsive card grid of the 6 dashboards using a static `DASHBOARD_REGISTRY` array defined in the same file. Props: `onSelect: (id: string) => void`.

**Rationale**: Co-locating the registry with the landing page keeps the feature self-contained. The registry is a simple array — no Context, no API, no IndexedDB.

**Alternatives considered**: Defining the registry in Dashboard.tsx — rejected, would pollute an already very large file.

---

## Decision 4: Breadcrumb placement

**Decision**: Rendered at the top of the individual dashboard view inside the `selectedMenu === "dashboards"` branch of Dashboard.tsx, above the dashboard component. A single `DashboardsBreadcrumb` component (or inline JSX) receives `dashboardLabel` and `onBack` props.

**Rationale**: The breadcrumb belongs to the navigation shell, not the dashboard component itself. Keeping it in Dashboard.tsx means zero changes to the 6 existing dashboard components.

**Alternatives considered**: Embedding the breadcrumb inside each dashboard component — rejected, would require touching 6 files and coupling navigation to content.

---

## Decision 5: Error boundary

**Decision**: Wrap each individual dashboard render in a lightweight React error boundary class component defined locally in Dashboard.tsx (or a shared `src/components/ui/ErrorBoundary.tsx` if one already exists).

**Rationale**: FR-015 requires that a dashboard render failure shows an inline error rather than crashing the whole page. An error boundary is the correct React mechanism.

**Alternatives considered**: try/catch in render — not possible in React; suspense fallback — only covers async throws, not synchronous render errors.

---

## Decision 6: Dashboard registry — the 6 entries

| ID | Label | Icon (Lucide) | Description |
|----|-------|---------------|-------------|
| `pipeline-forecast` | Pipeline & Forecast | `TrendingUp` | Track opportunities, configure stages, and evaluate quota attainment. |
| `team-performance` | Team Performance | `BarChart2` | Monitor rep activity, deal velocity, and team-wide KPIs. |
| `forecast-commit` | Forecast & Commit | `Target` | Review forecast submissions and commit numbers by period. |
| `cro-command-center` | CRO Command Center | `ShieldCheck` | Executive-level revenue health, pipeline coverage, and risk signals. |
| `rep-command-center` | Rep Command Center | `UserRound` | Individual rep scorecard, pipeline, and coaching insights. |
| `deal-intel-leadership` | Deal Intel Leadership | `Briefcase` | Cross-deal intelligence view for leadership teams. |

These IDs match the `dashboardsSubTab` values already used in `Amit-training`'s Dashboard.tsx.
