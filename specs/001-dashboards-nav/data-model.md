# Data Model: Dashboards Sidebar Navigation Entry

This feature introduces no persistent data. All state is ephemeral (React component state, reset on page reload).

---

## Runtime State

### DashboardsNavigationState

Lives in `Dashboard.tsx` as two `useState` values.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `selectedMenu` | `string` | (from API) | When set to `"dashboards"`, the Dashboards section is active. Driven by sidebar click. |
| `selectedDashboard` | `string \| null` | `null` | `null` = show landing page. A dashboard ID (e.g. `"pipeline-forecast"`) = show that dashboard's full view. |

**State transitions:**

```
Sidebar click "Dashboards"
  → selectedMenu = "dashboards", selectedDashboard = null
  → Landing page renders

User clicks a dashboard card
  → selectedDashboard = "<id>"
  → Individual dashboard view renders with breadcrumb

User clicks "Dashboards" breadcrumb
  → selectedDashboard = null
  → Landing page renders

User clicks a different sidebar item
  → selectedMenu = "<other>", selectedDashboard = null (reset)
  → Dashboards section exits
```

---

## Static Configuration

### DashboardDefinition

Defined as a const array in `src/components/dashboard/DashboardsLandingPage.tsx`. Never mutated at runtime.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier matching the `dashboardsSubTab`/`selectedDashboard` values used in Dashboard.tsx (e.g. `"pipeline-forecast"`). |
| `label` | `string` | Display title shown on the card and in the breadcrumb (e.g. `"Pipeline & Forecast"`). |
| `description` | `string` | One-line description shown on the landing page card. |
| `icon` | `LucideIcon` | Lucide React icon component reference for the card. |

**Validation rules:**
- `id` must be unique across all entries.
- `id` values must match the switch/conditional keys used in Dashboard.tsx to render the corresponding dashboard component.
- All 6 entries are always present; no entries are added or removed at runtime.

---

## Component Contracts (props)

### DashboardsLandingPage

```
Props:
  onSelect: (id: string) => void   // called when user clicks a dashboard card
```

### DashboardsBreadcrumb (inline or separate component)

```
Props:
  label: string       // dashboard display name, e.g. "Pipeline & Forecast"
  onBack: () => void  // called when user clicks "Dashboards" in the breadcrumb
```

No persistence (localStorage, IndexedDB, or API) is used by this feature.
