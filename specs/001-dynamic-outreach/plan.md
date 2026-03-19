# Implementation Plan: Dynamic Email & LinkedIn DM Generation

**Branch**: `001-dynamic-outreach` | **Date**: 2026-03-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-dynamic-outreach/spec.md`

## Summary

Add a "Dynamic Email" card to the Personal Intelligence tab in the contact detail view. The card calls POST `/359E695A` with the enrichment `person_id` and a user prompt to generate a personalized email (subject + body). Includes copy-to-clipboard, loading/error states, and disabled state when enrichment data is missing. LinkedIn DM Card is deferred to a future iteration.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React, shadcn/ui (Card, Button, Textarea, Select), Tailwind CSS, Lucide icons
**Storage**: N/A (no caching — on-demand generation only)
**Testing**: Manual verification (no test framework configured in project)
**Target Platform**: Web browser (Vite dev server, production build)
**Project Type**: Web application (SPA)
**Performance Goals**: < 15 seconds for generation including API response time
**Constraints**: Must use existing `authToken` pattern, `Person_enrichment_GoLang_API_BASE_URL`, native `fetch`
**Scale/Scope**: 1 new card component, 1 modified file (ContactTabularView.tsx), type additions

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a blank template — no project-wide principles defined. No gate violations.

**Post-Phase 1 Re-check**: Still no violations. Design follows existing codebase patterns (cards in `src/components/contact/cards/`, props from `ContactTabularView`, shadcn/ui components, native fetch with authToken).

## Project Structure

### Documentation (this feature)

```text
specs/001-dynamic-outreach/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0: Research decisions
├── data-model.md        # Phase 1: Entity definitions & state machine
├── quickstart.md        # Phase 1: Dev setup & verification steps
├── contracts/
│   ├── dynamic-email-api.md    # POST /359E695A contract
│   └── linkedin-dm-api.md      # GET /A95A3E8D contract
├── checklists/
│   └── requirements.md         # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── contact/
│       ├── cards/
│       │   └── DynamicEmailCard.tsx      # NEW — Dynamic Email generation card
│       └── ContactTabularView.tsx        # MODIFY — Register new card
└── types/
    └── index.ts                          # MODIFY — Add API response types
```

**Structure Decision**: Frontend-only changes within the existing React SPA. One new card component co-located in the existing `cards/` directory following established patterns. No new directories, hooks, or services needed — direct `fetch` calls within the component.

## Implementation Phases

### Phase 1: Types & Dynamic Email Card

**Goal**: Add TypeScript types and the Dynamic Email card with full functionality.

**Files**:
1. `src/types/index.ts` — Add interface: `DynamicEmailResponse`
2. `src/components/contact/cards/DynamicEmailCard.tsx` — New card component:
   - Props: `personId?: string`, `contactName?: string`
   - State: `prompt`, `generatedEmail`, `isLoading`, `error`
   - Prompt textarea + "Generate Email" button
   - POST fetch to `${Person_enrichment_GoLang_API_BASE_URL}/359E695A`
   - Display subject + body with copy buttons
   - Disabled state when no `personId` with explanatory message
   - Loading spinner during generation
   - Error message with retry
3. `src/components/contact/ContactTabularView.tsx` — Add `DynamicEmailCard` to `getPersonalIntelligenceCards()` via new `getOutreachCards()` sub-aggregator

**Acceptance**: Navigate to enriched contact → enter prompt → generate email → copy subject/body → verify disabled state on non-enriched contact.

### Phase 2: LinkedIn DM Card (DEFERRED)

Deferred per user request. Will be implemented in a future iteration.

## Key Design Decisions

| Decision | Choice | Rationale |
| -------- | ------ | --------- |
| Card pattern | Direct `useState` + `fetch` | On-demand generation, not auto-fetch; `useContactCardData` is for load-on-mount |
| API base URL | `Person_enrichment_GoLang_API_BASE_URL` | Same service as existing enrichment endpoints (74683A13) |
| person_id source | `contactData?.data?.id` | Enrichment person ID, distinct from CRM `selectedContactId` |
| LinkedIn DM | Deferred | User requested to skip this phase for now |
| Caching | None | Generation is prompt-dependent; caching would return stale results |

## Complexity Tracking

No constitution violations to justify.
