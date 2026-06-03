# Implementation Plan: Manual Contact Stage Override

**Branch**: `feature/SAL-597-manual-contact-stages` | **Date**: 2026-06-03 | **Spec**: [spec.md](./spec.md)
**Jira**: [SAL-597](https://saleslifejira.atlassian.net/browse/SAL-597) (Bug)
**Input**: Feature specification from `specs/SAL-597-manual-contact-stages/spec.md`

## Summary

Let sales reps manually override a contact's colour-coded stage and add a new **grey** ("not interested" / parked) stage. Today the frontend *derives* the stage entirely from `lastActivityTime` (green < 3d, yellow 3–7d, red > 7d) in two places — `getStageIndicator()` ([ContactListSimple.tsx:136](../../src/components/contact/ContactListSimple.tsx#L136)) and `getContactActivityStage()` ([Dashboard.tsx:274](../../src/pages/Dashboard.tsx#L274)) — with no persisted stage field.

The technical approach:

1. Add a persisted, server-sourced `stage` (`'green' | 'yellow' | 'red' | 'grey'`) and `manualOverride` flag to the `Contact` type, populated from the contacts API response.
2. Introduce a single **effective-stage** helper (`getContactStage`) that returns the manual stage when present, otherwise the activity-derived stage. Replace the two duplicated derivations with it.
3. Add a reusable **`ContactStageControl`** — a segmented button group of four colour swatches — used on both the contact card (list) and the contact detail view. Selecting a stage issues a PATCH to the contact-stage endpoint and updates UI optimistically.
4. Extend the centralized colour constants with a `GREY` stage colour and a `STAGE` map.
5. Add `grey` to the contact-list stage filter and widen the `'green' | 'yellow' | 'red'` filter type to include `'grey'`.
6. Persist the change to the IndexedDB contact cache so it survives reload and stays consistent between list and detail views.

Out of scope (per clarification): attaching outreach tasks / `outreachTypeId`, and any CRM push.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, shadcn/ui (Radix), Tailwind CSS 3, Lucide React, native `fetch`; date-fns (`differenceInDays`)
**Storage**: Server is source of truth for the manual stage; client mirrors into the custom IndexedDB wrapper (`src/utils/indexedDB.ts`, "saleslife" DB) and in-memory React state. No CRM write.
**Testing**: Playwright E2E (per project convention); type check via `npx tsc --noEmit`; build via `npm run build`
**Target Platform**: Web SPA (Vite 5 + SWC), desktop + embedded contexts
**Project Type**: Single-project web frontend (`src/`)
**Performance Goals**: Stage change reflected in UI < 1s, optimistic (no full refetch needed)
**Constraints**: SalesLife-only (no CRM push); manual stage must not be clobbered by activity derivation; no page refresh; follow `authToken` header + `API_ENDPOINTS` opaque-id conventions; no axios; no new Context provider
**Scale/Scope**: ~3 modified files + 1 new component + 1 new endpoint constant; touches contact list card and contact detail view

### API contract (from ticket)

`PATCH {API_BASE_URL}/F7C3A291/<contact-guid>` with header `authToken`, `Content-Type: application/json`:

| Action | Body | Notes |
|---|---|---|
| Set grey (park, remove tasks) | `{ "stage": "grey" }` | Server removes outreach tasks |
| Set active stage (manual pin) | `{ "stage": "green" \| "yellow" \| "red" }` | Override stays in effect |
| Re-engage from grey | `{ "stage": "yellow", "manualOverride": false }` | Clears override → back to automation; colour is seed |

The frontend never sends `outreachTypeId` (deferred). It sends `manualOverride: false` **only** when the contact's current stage is grey and the rep picks an active colour.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is an unfilled template (placeholder principles only) — there are no ratified, enforceable constitutional gates. Project-level guardrails from `CLAUDE.md` are treated as the operative constraints and are satisfied by this design:

- ✅ Native `fetch` + `authToken` header (no axios)
- ✅ Uses `API_ENDPOINTS` opaque-id pattern; new endpoint id `F7C3A291` added to `src/lib/utils.ts`
- ✅ No new Context provider (state stays in existing component state + IndexedDB cache + props callbacks already wired for contact updates)
- ✅ shadcn/ui + Tailwind + `cn()`; colours centralized in `src/lib/colors.ts`
- ✅ Co-located component under `src/components/contact/`
- ✅ No secrets, no hardcoded URLs (`config`/`API_BASE_URL`)
- ✅ Loose TS preserved (no `strict` flags added)

**Result**: PASS (no violations; Complexity Tracking not required).

## Project Structure

### Documentation (this feature)

```text
specs/SAL-597-manual-contact-stages/
├── spec.md              # /speckit.specify + /speckit.clarify output
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── contact-stage.md # Phase 1 output (PATCH contract + effective-stage rules)
├── checklists/
│   └── requirements.md  # spec quality checklist
└── tasks.md             # /speckit.tasks output (NOT created here)
```

### Source Code (repository root)

```text
src/
├── types/
│   └── index.ts                         # MODIFY: add ContactStage type; add stage + manualOverride to Contact
├── lib/
│   ├── colors.ts                        # MODIFY: add GREY + STAGE colour map
│   └── utils.ts                         # MODIFY: add UpdateContactStage endpoint id ("F7C3A291")
├── components/contact/
│   ├── ContactStageControl.tsx          # NEW: segmented 4-swatch control + PATCH/optimistic logic
│   ├── ContactListSimple.tsx            # MODIFY: render control on card; replace getStageIndicator with effective stage; add grey to filter; widen filter type
│   ├── ContactTabularView.tsx           # MODIFY: render control in detail view header/basic info
│   ├── cards/
│   │   └── ContactBasicInfoCard.tsx     # MODIFY (likely host of the detail-view control)
│   └── utils/
│       └── contactStage.ts              # NEW: getContactStage() effective-stage helper + stage metadata (label/color)
├── utils/
│   └── indexedDB.ts                      # REUSE: updateContactInCache / updateContactObject (already exist)
└── pages/
    └── Dashboard.tsx                     # MODIFY: use getContactStage for stageFilteredContacts; widen contactsStageFilter type to include 'grey'

tests/
└── (Playwright E2E per project convention)
```

**Structure Decision**: Single-project web frontend. The new logic is isolated in two new files (`ContactStageControl.tsx` UI + `utils/contactStage.ts` pure helper) so the control can be dropped into both the list card and the detail view, and so the effective-stage rule lives in exactly one place (replacing the two current duplicated derivations). All other changes are surgical edits to existing files.

## Key Design Decisions

1. **Single effective-stage helper.** `getContactStage(contact)` returns `contact.stage` (manual) if set, else `getContactActivityStage(contact)` (derived). Both the colour dot and the filter call it, eliminating the current duplication between `ContactListSimple` and `Dashboard` and guaranteeing manual overrides win everywhere.
2. **Server is source of truth; client mirrors.** The PATCH response (or the optimistic local value) updates the in-memory contact and the IndexedDB cache via the existing `updateContactInCache` / `updateContactObject` helpers — the same pattern the Edit-contact flow already uses ([ContactListSimple.tsx:1769](../../src/components/contact/ContactListSimple.tsx#L1769)). No new persistence layer.
3. **Optimistic update with revert.** On click, set the stage locally immediately; on PATCH failure, revert to the prior stage and show an error toast (FR-012).
4. **Implicit re-engage.** `ContactStageControl` decides the body: grey → `{stage:'grey'}`; active colour while currently grey → `{stage, manualOverride:false}`; active colour otherwise → `{stage}`. Picking the current stage is a no-op.
5. **Reuse the existing update-propagation callbacks.** `onContactUpdated` is already threaded from the list to the parent; the control reuses it so list and detail stay consistent in-session (FR-014) without a new Context.
6. **Filter stays client-side by default.** Extend the existing client-side `stageFilteredContacts` derivation to use `getContactStage` (so grey works); the existing server-side `DFE44EAD?stage=` filter path is left untouched unless grey must be passed there too — flagged in research.

## Complexity Tracking

No constitution violations. Table intentionally omitted.
