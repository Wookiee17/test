# Tasks: Contact Enrichment Loading Banner

**Input**: Design documents from `/specs/001-contact-enrichment-banner/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story. US3 (API Integration) comes first as it provides the data that US1 (Banner Display) depends on. US2 (Visual Consistency) is achieved by copying the company banner pattern in US1.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: User Story 3 - Enrichment Status API Integration (Priority: P1)

**Goal**: Call the enrichment status API when a contact is selected and track the `is_enriched` response value as component state.

**Independent Test**: Select a contact, verify network tab shows GET request to `/api/v2/{contactId}` with correct query params. Confirm `isContactEnriched` state updates based on response.

### Implementation

- [x] T001 [US3] Add `isContactEnriched` state variable (`useState<boolean>(false)`) in `src/pages/Dashboard.tsx` near existing contact state declarations (around line 615)
- [x] T002 [US3] Add enrichment status API call in the `fetchContactData` function in `src/pages/Dashboard.tsx` — call `GET ${Person_enrichment_GoLang_API_BASE_URL}/api/v2/${contactId}?x-client=saleslife&email=${encodeURIComponent(email)}&linkedin_url=${encodeURIComponent(linkedinUrl)}` with `authToken` header, set `isContactEnriched` to `data.is_enriched === true`, wrap in try/catch to fail silently (set `false` on error)
- [x] T003 [US3] Reset `isContactEnriched` to `false` when `selectedContactId` changes in `src/pages/Dashboard.tsx` (in the existing contact selection handler)
- [x] T004 [US3] Pass `isContactEnriched` as a prop in the contactData object to ContactTabularView in `src/pages/Dashboard.tsx` (around line 8962)

**Checkpoint**: API integration complete. `isContactEnriched` state is set based on API response and passed to ContactTabularView.

---

## Phase 2: User Story 1 - Contact Enrichment Loading Indicator (Priority: P1)

**Goal**: Display a blue loading banner with animated spinner and "Setting up the contact..." text between ContactHeader and tab navigation when `isContactEnriched` is true and APIs are still loading.

**Independent Test**: Select a contact with `is_enriched: true`, verify banner appears with spinner, shows secondary message after 3 seconds, and disappears when APIs finish loading.

### Implementation

- [x] T005 [US1] Add `isContactEnriched` to the `ContactTabularViewProps` interface and destructure it in the component (default `false`) in `src/components/contact/ContactTabularView.tsx` (props interface around line 154, destructure around line 194)
- [x] T006 [US1] Add `isContactLongLoading` state (`useState<boolean>(false)`) in `src/components/contact/ContactTabularView.tsx` near existing loading states (around line 251)
- [x] T007 [US1] Add `useEffect` for the 3-second long-loading timer — when `isContactEnriched && (externalLoading || !contactData)` is true, start a 3-second `setTimeout` to set `isContactLongLoading = true`; clear timeout and reset to `false` when banner condition becomes false or on cleanup in `src/components/contact/ContactTabularView.tsx`
- [x] T008 [US1] Add banner JSX between `<ContactHeader />` and the tab navigation `<div>` in `src/components/contact/ContactTabularView.tsx` (around line 2873) — copy exact banner markup from `src/components/company/CompanyTabularView.tsx` lines 1987-2011, change text to "Setting up the contact...", use `isContactEnriched && (externalLoading || !contactData)` as show condition, use `isContactLongLoading` for secondary message visibility
- [x] T009 [US1] Add `isContactLongLoading` reset to `false` in the existing `selectedContactId` change `useEffect` in `src/components/contact/ContactTabularView.tsx` (around line 223)

**Checkpoint**: Banner displays correctly for enriched contacts, shows secondary message after 3 seconds, disappears when data loads, resets on contact switch.

---

## Phase 3: User Story 2 - Banner Consistency with Company Page (Priority: P2)

**Goal**: Ensure the contact banner has 100% visual parity with the company banner, including dark mode support.

**Independent Test**: Compare contact banner side-by-side with company banner — verify identical colors, spacing, spinner, text size, dark mode styling.

### Implementation

- [x] T010 [US2] Verify banner classes in `src/components/contact/ContactTabularView.tsx` exactly match company banner classes from `src/components/company/CompanyTabularView.tsx` lines 1987-2011: `bg-blue-50 dark:bg-blue-900/30`, `border-b border-blue-200 dark:border-blue-800`, `text-blue-800 dark:text-blue-200`, `text-blue-500 dark:text-blue-400`, `text-blue-700/80 dark:text-blue-300/80`, `animate-spin` SVG spinner

**Checkpoint**: Visual parity confirmed between contact and company banners in both light and dark mode.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and edge case validation

- [x] T011 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [x] T012 Run `npm run build` to verify production build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US3 - API Integration)**: No dependencies — can start immediately
- **Phase 2 (US1 - Banner Display)**: Depends on Phase 1 completion (needs `isContactEnriched` prop)
- **Phase 3 (US2 - Visual Consistency)**: Depends on Phase 2 completion (needs banner to exist)
- **Phase 4 (Polish)**: Depends on all phases complete

### Within Each Phase

- **Phase 1**: T001 → T002 → T003 (can be parallel with T002) → T004
- **Phase 2**: T005 → T006 → T007 → T008 → T009
- **Phase 3**: T010 (single verification task)
- **Phase 4**: T011 and T012 can run in parallel

### Parallel Opportunities

- T001 and T003 touch different parts of Dashboard.tsx but T003 depends on knowing the state name from T001
- T011 and T012 can run in parallel (different commands, read-only checks)
- Phase 1 and Phase 2 are sequential (Phase 2 depends on Phase 1's prop)

---

## Implementation Strategy

### MVP First (User Story 3 + User Story 1)

1. Complete Phase 1: API Integration (T001-T004) — data flows
2. Complete Phase 2: Banner Display (T005-T009) — UI visible
3. **STOP and VALIDATE**: Test with an enrichable contact manually
4. If working → proceed to Phase 3 + Phase 4

### Incremental Delivery

1. Add API call → verify network request fires correctly
2. Add banner → verify it shows/hides correctly
3. Verify visual parity → dark mode check
4. Build verification → ready for PR

---

## Notes

- This feature modifies only 2 existing files — no new files needed
- Banner JSX is copied directly from CompanyTabularView.tsx with text change
- Fail-silent pattern: API errors → `isContactEnriched = false` → no banner
- The `externalLoading || !contactData` condition reuses existing loading state from Dashboard.tsx
- No new dependencies or packages required
