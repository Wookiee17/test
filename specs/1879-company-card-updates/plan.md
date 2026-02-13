# Implementation Plan: Company Card Validation & Locations Show More

**Branch**: `1879-company-card-updates` | **Date**: 2026-02-09 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/1879-company-card-updates/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Enforce mandatory company name/domain fields in the add/edit modal, add a collapsed "Show more" pattern for the locations card, and implement a fallback workflow for the create-company API (`/43523E35`) that navigates to the returned `companyId` when a failure still yields an ID. Client validation happens before network calls, with inline errors and persistent form state; locations list truncates to the first three entries with keyboard-accessible toggle; error responses with `companyId` produce a toast/banner CTA that routes to `/a/{id}` while logging telemetry.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript 5.x + React 18 (Vite)  
**Primary Dependencies**: React Router 6, local component library (Fluent UI tokens), existing toast utilities, analytics tracker  
**Storage**: Browser localStorage for auth token + in-memory React state  
**Testing**: Jest + React Testing Library (needs confirmation)  
**Target Platform**: Browser SPA (desktop)  
**Project Type**: Single SPA repo (`src/components/...`)  
**Performance Goals**: Locations card initial render under 16ms collapsed; no additional network requests for validation  
**Constraints**: Must not create duplicate companies; keyboard accessibility for toggles; avoid blocking UI on create-company fallback  
**Scale/Scope**: Affects company list/card views for all users interacting with `/dashboard` and `/a/:companyId`

## Constitution Check

Project constitution is still placeholder; no explicit gates defined. Treat as soft pass but note that accessibility and telemetry requirements come straight from feature spec.

## Project Structure

### Documentation (this feature)

```text
specs/1879-company-card-updates/
├── plan.md
├── spec.md
├── research.md          # TODO Phase 0
├── data-model.md        # TODO Phase 1
├── quickstart.md        # TODO Phase 1
├── contracts/           # TODO Phase 1
└── tasks.md             # TODO Phase 2
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
src/
├── components/
│   ├── company/CompanyListSimple.tsx     # Add/edit modal & list
│   └── cards/
│       ├── LocationsCard.tsx             # Locations UI
│       └── CompanyForm.tsx (shared)
├── contexts/, hooks/, utils/ (toast + analytics)
└── styles/

tests/
└── (add/extend React Testing Library suites as needed)
```

**Structure Decision**: Modify existing React components under `src/components/company` and `src/components/cards`; no new packages needed. Add helper utilities (e.g., `useCompanyFormValidation`) inline or under `components/company/utils.ts` if logic grows.

## Phase 0: Discovery & Research

1. Audit `CompanyListSimple` state management to understand how `newCompany` and `selectedCompanyForAction` are persisted; note existing validation (HTML `required`, regex) and toast usage.  
2. Confirm `LocationsCard` data source (likely `company.data.company_overview.locations`); decide on collapsed threshold (spec suggests 3).  
3. Document create-company API error shape via cURL (provided) and verify failure responses include JSON body with `companyId`.  
4. Identify analytics helper (`trackEvent`) for logging validation failures and fallback navigations.  
5. Decide between toast vs. inline banner; default to toast with CTA per spec.

Deliverable: `research.md` summarizing findings and any open questions.

## Phase 1: Design & Contracts

1. Define `CompanyFormDraft` state shape in `data-model.md`, including `errors` map and `isDirty`.  
2. Document `CompanyLocationList` view model plus collapse logic.  
3. Capture fallback response contract in `contracts/company-create-error.json` (status code, payload).  
4. Provide QA steps in `quickstart.md` for toggling validation errors and simulating API failure with ID.  
5. Update constitution notes if accessibility or telemetry introduces new gates (currently none).

## Phase 2: Implementation Steps

1. **Form validation layer**  
   - Add a lightweight validation helper ensuring `name` and `website` (or `domain`) are non-empty, trimming whitespace.  
   - Display red asterisk in label + apply `aria-required`.  
   - Show inline error text and red border when validation fails; disable Save until resolved.  
   - Preserve other fields in state when errors occur.

2. **Edit modal parity**  
   - Reuse validation logic for edit path (`selectedCompanyForAction`).  
   - Ensure clearing website triggers same errors before PUT call.

3. **Locations show-more**  
   - Update `LocationsCard.tsx` to slice locations to `DEFAULT_VISIBLE = 3`.  
   - Add toggle button with label `Show more (N)` / `Show less`.  
   - Maintain `isExpanded` state per card; ensure keyboard/ARIA attributes.  
   - Keep `CardActions` section intact.

4. **Fallback navigation**  
   - In `handleSubmit` (create), inspect failed response body for `companyId`.  
   - If present, show toast/banner with ID and CTA; clicking CTA should call router (`navigate(`/a/${companyId}`)`).  
   - Avoid auto-navigation; rely on user action.  
   - Log analytics event with status + ID.  
   - Ensure we do **not** retry creation automatically.

5. **Telemetry**  
   - Use `trackEvent` (or similar) for `company_form.validation_failed`, `company_locations.toggle`, `company_form.navigate_after_error`. Include payload details per analytics schema.

6. **Tests**  
   - Add unit tests for validation helper (blank strings, whitespace).  
   - RTL test verifying inline error on empty domain and success after input.  
   - RTL test for `LocationsCard` toggle & keyboard activation (Space/Enter).  
   - Mock fetch returning error with `companyId` and assert toast CTA triggers `navigate`.

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Duplicate company creation if fallback not handled | High | Detect `companyId` in error responses and block retries |
| Loss of user-entered data after validation failure | Medium | Maintain controlled inputs and avoid resetting `newCompany` state on error |
| Locations toggle causing layout jump | Medium | Animate height changes smoothly; keep toggle visible when expanded |
| Accessibility regressions | Medium | Use `aria-expanded`, focus management, keyboard listeners |

## Open Questions

1. Should the fallback CTA live in a toast (current pattern) or inline banner within modal?  
2. Do we need to normalize website/domain values (strip protocol) before validation or store as-is?  
3. Any server-side validation messages we should surface alongside client validation?

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| _None_ | – | – |
