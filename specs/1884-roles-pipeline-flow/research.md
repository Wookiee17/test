# Phase 0 Research: Roles Pipeline Flow

## Decision Log

### 1. Sidebar Navigation Pattern
- **Decision**: Extend the existing `SidebarMenuButton` inventory rather than creating an all-new sidebar structure.
- **Rationale**: `src/components/ui/sidebar.tsx` already centralizes variants, tooltips, and responsive behavior; reusing it ensures consistent collapse/expand interactions.
- **Alternatives Considered**:
  - *Custom sidebar button just for Roles*: rejected because it would bypass global active-state logic and tracking hooks.
  - *Top-level tab instead of sidebar entry*: rejected because user explicitly asked for a sidebar button.

### 2. Page Container Strategy
- **Decision**: Implement Roles as another Dashboard tab/state (similar to Contacts and Companies) instead of a standalone page component.
- **Rationale**: Dashboard already interprets `/c`, `/a`, etc. using `initialMenu` and `selectedMenu` state; piggybacking keeps layout, auth wrapper, and telemetry consistent.
- **Alternatives Considered**:
  - *New top-level Route with independent layout*: adds duplicate chrome and breaks knowledge base of `/dashboard` vs `/c` patterns.

### 3. Data Layer Approach
- **Decision**: Use static dummy data modules (`roles.data.ts`) with helper selectors to power list view + cascading dropdowns.
- **Rationale**: Requirement explicitly states dummy data; storing in dedicated module keeps React components clean and lets us replace with API hooks later.
- **Alternatives Considered**:
  - *Inline arrays inside component*: harder to unit-test and reuse between list + panel.
  - *Mock API service w/ fetch*: overkill for current scope.

### 4. URL State Synchronization
- **Decision**: Introduce `useUrlSync` hook that reads/writes search params for search text, filter chips, and dropdown selections using `useSearchParams` from `react-router-dom`.
- **Rationale**: Contacts currently mixes `navigate` calls and manual `location.search` parsing inside `Dashboard.tsx`. Encapsulating logic prevents regressions and ensures deep links remain shareable.
- **Alternatives Considered**:
  - *Reuse existing Contacts logic verbatim*: risk of regressions because contacts code is tightly coupled to contact IDs and stage filters.
  - *Rely on Redux/context*: not present in project; would add unnecessary dependency.

### 5. CRUD Interaction Shell
- **Decision**: Reuse Fluent UI `Dialog`, `TextField`, and `Dropdown` components already used elsewhere (e.g., Files or Deals) for add/edit forms, but keep operations client-side.
- **Rationale**: Maintains styling parity and user expectation; easy to migrate to API by swapping data provider.
- **Alternatives Considered**:
  - *Radix Dialog + custom styles*: deviates from "use Fluent UI" requirement.

### 6. Cascading Dropdown Enablement
- **Decision**: Manage enable/disable state via derived booleans from selected IDs and memoized selectors mapping role → pipelines → deals.
- **Rationale**: Keeps panel deterministic; easier to test.
- **Alternatives Considered**:
  - *Imperative `useEffect` toggling `disabled` attributes*: increases risk of stale state.

### 7. Telemetry / Tracking
- **Decision**: Call `trackEvent` with new event names (`roles_nav_click`, `roles_pipeline_add`, etc.) in the same spots Contacts uses `trackEvent`.
- **Rationale**: Aligns with existing instrumentation requirements and ensures analytics teams can filter easily.
- **Alternatives Considered**:
  - *Console logging only*: fails telemetry gate.

## Outstanding Questions
None. All requirements are implementable with available context; any backend/API alignment will be outlined in contracts for future work.
