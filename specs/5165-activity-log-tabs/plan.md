# Implementation Plan: Activity Log Tabbed UI

**Branch**: `5165-activity-log-tabs` | **Date**: 2026-04-16 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/5165-activity-log-tabs/spec.md`

## Summary

Redesign the activity logging dialog from a single-form modal with a type dropdown to a HubSpot-style tabbed interface with 5 dedicated tabs (Call, Email, Meeting, DM, Message). Each tab has type-specific fields: Call adds outcome/direction dropdowns, Meeting adds outcome dropdown plus follow-up task and associated records. All tabs share a required subject field, date/time picker, and rich text editor. The existing `LogActivityDialog.tsx` will be replaced with a new component architecture using shadcn/ui Tabs.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, shadcn/ui (Radix primitives), Tailwind CSS 3, TanStack Query v5
**Storage**: N/A (API-backed, session state for tab memory via React state or localStorage)
**Testing**: Playwright E2E
**Target Platform**: Web (modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: Dialog open < 100ms, form submission < 2s round-trip
**Constraints**: No new npm dependencies; reuse existing shadcn/ui components (Tabs, Select, Dialog, Popover)
**Scale/Scope**: Single dialog component used across contact and company detail pages

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not configured (template placeholders only). No gates to check. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/5165-activity-log-tabs/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (empty — pure frontend feature)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── api/
│   └── activityApi.ts                    # MODIFY — extend LogActivityRequest with new fields
├── components/
│   ├── ui/
│   │   ├── tabs.tsx                      # EXISTING — shadcn/ui Tabs (reuse)
│   │   ├── select.tsx                    # EXISTING — shadcn/ui Select (reuse)
│   │   └── dialog.tsx                    # EXISTING — shadcn/ui Dialog (reuse)
│   ├── common/
│   │   └── RichTextEditor.tsx            # EXISTING — reuse for body field
│   └── contact/
│       └── cards/
│           ├── LogActivityDialog.tsx     # REPLACE — new tabbed dialog component
│           ├── CallTabForm.tsx           # NEW — Call tab form with outcome/direction
│           ├── EmailTabForm.tsx          # NEW — Email tab form (simple)
│           ├── MeetingTabForm.tsx        # NEW — Meeting tab form with outcome/follow-up/records
│           ├── SimpleTabForm.tsx         # NEW — Shared form for DM/Message tabs
│           └── ContactTimelineFeed.tsx   # MODIFY — update dialog props if needed
```

**Structure Decision**: Co-locate new tab form components inside `src/components/contact/cards/` alongside the existing `LogActivityDialog.tsx`, following the project's pattern of co-locating feature-specific components within their domain folder.

## Complexity Tracking

No constitution violations to justify.
