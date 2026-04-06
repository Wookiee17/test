# Implementation Plan: Team Member Tag & Filter in Contact List

**Branch**: `001-contact-team-member-filter` | **Date**: 2026-04-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-contact-team-member-filter/spec.md`

## Summary

Add a team member ownership chip (colored badge) inline after each contact's name in the contact list — visible only to team managers. Add a "By Team Member" multi-select live filter to the filter panel that appends `&memberUserIds=guid1,guid2` to the contacts API call. No backend changes required; the API already returns owner data and accepts the filter param.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui Badge, TanStack Query v5 (existing), React Router v6, native fetch
**Storage**: N/A (no new storage; existing localStorage for `userId` and `authToken`)
**Testing**: Manual / Playwright E2E
**Target Platform**: Web (desktop-first, same as existing app)
**Project Type**: Web application (React SPA)
**Performance Goals**: Filter refresh within one API round-trip on each checkbox toggle
**Constraints**: No new API endpoints, no new Context providers, no axios
**Scale/Scope**: 3 files modified — `types/index.ts`, `ContactListSimple.tsx`, `Dashboard.tsx`

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. Standard project rules from `CLAUDE.md` apply:

- ✅ Use native `fetch` (no axios)
- ✅ Use `cn()` from `@/lib/utils`
- ✅ Use shadcn/ui Badge from `src/components/ui/`
- ✅ No new Context providers
- ✅ No hardcoded API URLs (use `API_BASE_URL` from config)
- ✅ Auth via `authToken` header (existing pattern)
- ✅ Co-locate no new files needed — changes are in existing files only

## Project Structure

### Documentation (this feature)

```text
specs/001-contact-team-member-filter/
├── plan.md              ✅ This file
├── research.md          ✅ Phase 0 — decisions & rationale
├── data-model.md        ✅ Phase 1 — entity changes & state
├── quickstart.md        ✅ Phase 1 — step-by-step implementation guide
├── checklists/
│   └── requirements.md  ✅ Spec quality checklist
└── tasks.md             ⏳ Phase 2 output (/speckit.tasks — not yet created)
```

### Source Code (files to modify)

```text
src/
├── types/
│   └── index.ts                              ← Add ownerUserId?, ownerName? to Contact type
├── components/
│   └── contact/
│       └── ContactListSimple.tsx             ← Chip rendering + Team Members filter section + 3 new props
└── pages/
    └── Dashboard.tsx                         ← isTeamManager, state, handler, URL param, prop pass-through
```

## Phase Roadmap

### Phase 1 — Type Extension (unblocking)
Extend `Contact` type. This must complete first as it unblocks TypeScript compilation for subsequent changes.

- Add `ownerUserId?: string` and `ownerName?: string` to `Contact` in `src/types/index.ts`

### Phase 2 — Contact Row Chip
Render the team member badge on each contact row.

- Add `isTeamManager`, `selectedMemberUserIds`, `onMemberFilterChange` props to `ContactListSimple`
- Import `Badge` from `@/components/ui/badge`
- Render chip after `<h3>` contact name, conditioned on `isTeamManager && contact.ownerName`
- Style: `bg-blue-100 text-blue-700 border-blue-200` via `cn()`

### Phase 3 — Team Members Filter
Add the multi-select filter section in the filter panel.

- Add `memberFilterExpanded` local state
- Derive `teamMemberFilterOptions` via `useMemo` from contacts
- Add "By Team Member" collapsible section after Role Filter section
- Each option toggles its userId in/out of `selectedMemberUserIds` and calls `onMemberFilterChange`

### Phase 4 — Dashboard Wiring
Connect everything in Dashboard.

- Add `contactsMemberUserIds: string[]` state
- Compute `isTeamManager` from `teams` and `localStorage.getItem("userId")`
- Add `handleContactMemberFilterChange` handler (updates state + re-fetches page 1)
- Extend API URL construction to append `&memberUserIds=...` when non-empty
- Pass `isTeamManager`, `selectedMemberUserIds`, `onMemberFilterChange` to `<ContactListSimple>`
- Reset `contactsMemberUserIds` on view filter changes

## Complexity Tracking

No constitution violations. This is a straightforward prop-drilling + UI extension pattern consistent with existing filters.
