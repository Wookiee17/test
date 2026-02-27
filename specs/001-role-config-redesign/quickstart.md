# Quickstart: Role Configuration UI Redesign

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
npm run dev
```

## Verify the Feature

1. Open the app in browser at `http://localhost:3000`
2. Navigate to the Settings/Admin area and select "Handover" from the sidebar menu
3. Verify the new Role Config sidebar shows roles grouped under "Individual Contributors" and "Managers"
4. Click a role (e.g., SDR) and verify the 4-tab interface loads

## Test Each Tab

### Filters Tab
- Check/uncheck Lead Stages and Contact Lifecycle checkboxes
- Verify counters update (e.g., "2/6", "3/7")
- Click "Qualified" preset and verify checkboxes update
- For SDR: verify "No pipeline access" message in Deal Pipelines

### Handoff Rules Tab
- Verify Handoff Configuration card shows conditions with colored badges
- Verify Entity Relationships section shows Account→Contact, Account→Deal, Contact→Deal

### Data Scope Tab
- Verify query filter shows in green code block
- Verify default views are listed
- Verify CRM properties are displayed

### Summary Tab
- Verify 4 count cards render (Lead Stages, Lifecycle Stages, Active Pipelines, Deal Stages)
- Verify Active Filters section reflects checkbox selections from Filters tab
- Verify Handoff Rules summary matches Handoff Rules tab

## Test Persistence

1. Make filter changes on the Filters tab
2. Click "Save Configuration"
3. Refresh the page
4. Reselect the same role
5. Verify selections are restored

## Test Dark/Light Mode

1. Toggle the theme (use the theme toggle in the app header)
2. Verify all cards, badges, borders, and text are readable in both modes

## Key Files

| File | Purpose |
|------|---------|
| `src/components/role-config/RoleConfigPageView.tsx` | Main page component |
| `src/components/role-config/role-config.data.ts` | Types + hardcoded data |
| `src/components/role-config/hooks/useRoleConfigState.ts` | State management |
| `src/pages/Dashboard.tsx` | Route integration (modified) |
