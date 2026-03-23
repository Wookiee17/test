# Quickstart: Ask Vivi Home Page Redesign

**Branch**: `001-vivi-home-redesign`

## Setup

```bash
git checkout 001-vivi-home-redesign
npm install          # no new packages needed
npm run dev          # start dev server at localhost:3000
```

## Environment Check

Ensure `.env.development` has these variables set:

```
VITE_MEETINGS_DATA_API_BASE_URL=https://saleslife-company-data-dev-...run.app
VITE_API_BASE_URL=...
```

## Key Files

| File | Role |
|---|---|
| `src/components/askVivi/AskViviHome.tsx` | Home page root — create this first |
| `src/components/askVivi/home/MeetingsPanel.tsx` | Meetings panel with agenda API |
| `src/components/askVivi/home/CrmCardsRow.tsx` | Scrollable recent CRM cards |
| `src/components/askVivi/home/CrmPanel.tsx` | Accounts / People / Deals panels |
| `src/api/agendaApi.ts` | Agenda API client |
| `src/components/askVivi/AskVivi.tsx` | Modify: swap welcome div with `<AskViviHome />` |

## Test the Home Page

1. Open `http://localhost:3000/vivi` (no active session)
2. Should see: avatar → input bar → CRM cards row → 4 panels
3. Type a question + Enter → should navigate to `/vivi/{sessionId}`
4. Click a meeting card → should navigate to `/m/{meetingId}`

## Backend Dependency

The **recently viewed API endpoint** needs to be confirmed with the backend team before implementing Phases 3 and 4. Ask for the endpoint ID for recently viewed contacts, accounts, people, and deals. In the meantime, `useRecentlyViewedQuery` returns an empty array and panels show empty state.

## Colors Reference

| Use | Value |
|---|---|
| Avatar / primary accent | `#6264A7` |
| Selected / CTA buttons | `#444791` |
| Panel background | `bg-muted` (CSS var) |
| Text | `text-foreground` / `text-muted-foreground` |
| Border | `border` (CSS var) |
