# Quickstart: Teams Management

**Branch**: `001-teams-crud` | **Date**: 2026-03-19

## Prerequisites

- Node.js + npm installed
- Project dependencies: `npm install`
- Environment variables configured (`.env` with `VITE_API_BASE_URL`)

## Dev Server

```bash
npm run dev          # Start on port 3000
npm run dev:staging  # Start with staging API
```

## Feature Location

```
src/
├── components/teamManagement/
│   ├── TeamList.tsx          # Left panel — team list with search
│   ├── TeamDetailView.tsx    # Right panel — team details display
│   ├── AddTeamForm.tsx       # Modal form — create new team
│   └── EditTeamForm.tsx      # Inline form — edit existing team
├── types/index.ts            # Team type definition
├── components/Sidebar.tsx    # Add "Teams" icon + route mapping
├── pages/Dashboard.tsx       # Teams state + fetch + render logic
└── App.tsx                   # /teams route registration
```

## Key Files to Modify

1. **`src/types/index.ts`** — Add `Team` type
2. **`src/App.tsx`** — Add `/teams` route with `<Dashboard initialMenu="teams" />`
3. **`src/components/Sidebar.tsx`** — Add "Teams" to `iconMap` and `routeForMenu`
4. **`src/pages/Dashboard.tsx`** — Add teams state, fetch functions, CRUD handlers, and render conditionals
5. **`src/components/teamManagement/`** — Create all 4 components (new directory)

## API Endpoints

| Operation | Method | Endpoint |
|-----------|--------|----------|
| Create | POST | `${API_BASE_URL}/A3F7B2C1` |
| Get All | GET | `${API_BASE_URL}/B4E8C3D2` |
| Update | PUT | `${API_BASE_URL}/D6A0E5F4/{teamId}` |
| Delete | DELETE | `${API_BASE_URL}/E7B1F6A5/{teamId}` |
| Get Users | GET | `${API_BASE_URL}/345C8531` (existing) |

## Verification

1. Navigate to `/teams` — should see teams list
2. Click "+" — should open create form
3. Fill name, select manager, select members, submit — team appears in list
4. Click a team — detail panel shows name, manager, members
5. Edit a team — changes persist
6. Delete a team — removed from list with confirmation
