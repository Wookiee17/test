# Quickstart: Roles Pipeline Flow

## Prereqs
- Node 20+, pnpm or npm installed
- Repo dependencies installed (`npm install`)
- Ensure you are on branch `1884-roles-pipeline-flow`

## Run the App
```bash
npm run dev
```
Launch http://localhost:5173 and sign in. The dashboard auto-selects the menu based on URL.

## Navigate to Roles View
1. Click the new **Roles** entry in the left sidebar.
2. Or open `http://localhost:5173/roles?search=&status=active` directly to deep-link with filters.

## Dummy Data Editing
- Dummy arrays live in `src/components/roles/roles.data.ts`.
- Update roles/pipelines/deals there to see changes instantly—no API calls.

## URL Sync Debugging
- `src/hooks/useUrlSync.ts` exposes `useRolesUrlState`. Log `params` to confirm URL updates when search/filter/dropdowns change.

## Telemetry
- `trackEvent("roles_nav_click", { path })` fires when the sidebar button is pressed.
- Verify events in console to confirm payload formatting before integrating with analytics.

## Testing
```bash
npm run test roles
```
Adds a Vitest suite under `tests/roles/RolesListView.test.tsx` covering list filtering and cascading dropdown enablement.
