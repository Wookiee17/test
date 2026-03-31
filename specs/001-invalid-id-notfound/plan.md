# Implementation Plan: Invalid ID / Not Found State

**Branch**: `001-invalid-id-notfound` | **Date**: 2026-03-31 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-invalid-id-notfound/spec.md`

## Summary

Implement graceful handling of invalid entity IDs across contact, company, deal, and meeting detail pages. When users navigate to these pages with non-existent IDs, the system currently shows blank/loading screens or errors. This feature adds a reusable "No data found" UI component that displays user-friendly messages ("No data found for Contact/Company/Deal/Meeting") with navigation links to recover. The component integrates with existing TanStack Query error handling patterns and prevents error toasts or console warnings from appearing when 404s occur for invalid IDs.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React 18, React Router v6, TanStack Query v5, shadcn/ui (Radix primitives), Tailwind CSS 3
**Storage**: N/A (frontend feature, no persistence)
**Testing**: Playwright E2E tests, React component testing patterns
**Target Platform**: Web browser (desktop + responsive)
**Project Type**: React web application (SPA)
**Performance Goals**: Not-found state displays within 2 seconds of page load; no hanging loading states
**Constraints**: <200ms p95 for error state rendering; zero console errors on 404 responses
**Scale/Scope**: 4 entity types (Contact, Company, Deal, Meeting); 4 detail page routes (/c/, /a/, /d/, /m/)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

✅ **No constitution violations identified**. The project (SalesLife v2.1) does not have a formal constitution.md file. This feature follows established CLAUDE.md conventions:

- **Tech Stack Compliance**: Uses TypeScript 5, React 18, TanStack Query v5, shadcn/ui, Tailwind CSS 3 — all already in the stack
- **Naming Conventions**: Component will follow PascalCase (`NotFoundState.tsx`), utilities in camelCase, directories in kebab-case
- **Code Standards**: Uses `cn()` from `@/lib/utils`, native `fetch` with `authToken` headers, `trackEvent()` for analytics
- **Architecture**: Co-locates utilities/hooks in feature folders, uses existing shadcn/ui components, follows TanStack Query patterns
- **Security**: No new secrets, auth tokens, or API keys exposed; all endpoints use existing `authToken` pattern
- **Testing**: Will follow Playwright E2E patterns used by the project
- **No breaking changes**: Pure frontend feature; no API contract changes required

✅ **GATE PASSED** — Proceed to Phase 0 research.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── ui/                    # shadcn/ui primitives
│   │   ├── NotFoundState.tsx  # NEW: Reusable not-found component
│   │   └── ...
│   ├── contact/               # Contact detail pages
│   │   ├── ContactDetail.tsx  # MODIFIED: Add NotFoundState handling
│   │   └── ...
│   ├── company/               # Company detail pages
│   │   ├── CompanyDetail.tsx  # MODIFIED: Add NotFoundState handling
│   │   └── ...
│   ├── deal/                  # Deal detail pages
│   │   ├── DealView.tsx       # MODIFIED: Add NotFoundState handling
│   │   └── ...
│   └── meetings/              # Meeting detail pages
│       ├── MeetingDetail.tsx  # MODIFIED: Add NotFoundState handling
│       └── ...
├── lib/
│   └── utils.ts               # (No changes)
├── types/
│   └── index.ts               # (No changes)
└── utils/
    └── (No changes)
```

**Structure Decision**: Frontend-only React SPA feature. Creates one new reusable UI component (`NotFoundState.tsx`) in `src/components/ui/`. Modifies four existing detail view components (contact, company, deal, meeting) to integrate the new component. No new services, API contracts, or utilities needed.

## Phase 0: Research & Clarifications

**Status**: ✅ Complete (spec has no NEEDS CLARIFICATION markers)

No research tasks required. All design decisions are clear from the specification:
- Error handling pattern: TanStack Query's error states (already in use)
- UI Component: reusable NotFoundState component (no precedent, but follows shadcn/ui patterns)
- Integration: Modify 4 detail view components to handle 404 errors
- Navigation: Use React Router's useNavigate hook (already imported in detail views)

**Deliverable**: `research.md` — *Not created (no clarifications)*

---

## Phase 1: Design & Contracts

### 1.1 Data Model

**Key Entities** (from spec):
- **Contact**: Entity with ID; 404 response = display "No data found for Contact"
- **Company**: Entity with ID; 404 response = display "No data found for Company"
- **Deal**: Entity with ID; 404 response = display "No data found for Deal"
- **Meeting**: Entity with ID; 404 response = display "No data found for Meeting"

**State Model**:
Each detail view has loading → success/error states. On 404, we transition to a "not-found" state:

```
Loading → [API Response] → {
  200 OK: Display Data ✓
  404 Not Found: Display NotFoundState ✓
  Other Error: Display Generic Error (existing behavior)
}
```

**Component Props** (`NotFoundState.tsx`):
```typescript
interface NotFoundStateProps {
  entityType: "Contact" | "Company" | "Deal" | "Meeting";  // Determines message
  onReturnHome?: () => void;                                  // Navigate home
  onViewList?: () => void;                                    // Navigate to list
}
```

### 1.2 Contracts

**No external contracts** — This is a pure frontend feature. No API endpoints are created or modified. Existing API returns 404 for missing entities (already part of the contract).

**Internal Component Contract** (NotFoundState.tsx):
- Input: `entityType` + optional callbacks
- Output: UI component with centered card, message, action buttons
- Styling: shadcn/ui + Tailwind CSS (consistent with existing UI)

### 1.3 Integration Points

1. **ContactDetail.tsx**:
   - Catch 404 from contact API call
   - Pass `entityType="Contact"` to NotFoundState
   - Provide link to `/c/` (contacts list)

2. **CompanyDetail.tsx**:
   - Catch 404 from company API call
   - Pass `entityType="Company"` to NotFoundState
   - Provide link to `/a/` (companies list)

3. **DealView.tsx**:
   - Catch 404 from deal API call
   - Pass `entityType="Deal"` to NotFoundState
   - Provide link to `/d/` (deals list)

4. **MeetingDetail.tsx**:
   - Catch 404 from meeting API call
   - Pass `entityType="Meeting"` to NotFoundState
   - Provide link to `/m/` (meetings list)

### 1.4 Deliverables

- `data-model.md` — Entity definitions and state transitions
- `contracts/` — (Empty; no external contracts)
- `quickstart.md` — Setup and testing guide

---

## Phase 1.5: Agent Context Update

Run `.specify/scripts/bash/update-agent-context.sh claude` to update agent-specific context with:
- New component: `NotFoundState.tsx` in `src/components/ui/`
- Modified views: Contact, Company, Deal, Meeting detail pages
- Pattern: TanStack Query error handling → NotFoundState component

---

## Phase 2: Implementation Tasks

**Deliverable**: `tasks.md` (generated by `/speckit.tasks` command)

Tasks will be ordered by dependency:
1. Create `NotFoundState.tsx` component (reusable, no dependencies)
2. Update ContactDetail.tsx to use NotFoundState (depends on #1)
3. Update CompanyDetail.tsx to use NotFoundState (depends on #1)
4. Update DealView.tsx to use NotFoundState (depends on #1)
5. Update MeetingDetail.tsx to use NotFoundState (depends on #1)
6. E2E tests for all 4 entity types navigating with invalid IDs
7. Manual QA and cross-browser testing
