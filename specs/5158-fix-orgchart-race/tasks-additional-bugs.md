# Tasks: Fix Company Popup, Deal CRM Icon, Contact Org Chart Title

**Input**: Design documents from `/specs/5158-fix-orgchart-race/`

## Phase 1: Bug 1 - Company Add Popup Not Clearing (Priority: P1)

- [ ] T001 [US1] In `src/components/company/CompanyListSimple.tsx`, add `setSelectedIndustryForAdd(null)`, `setIndustrySearchAdd("")`, and `setIndustryPopoverAddOpen(false)` to the form reset logic after successful submission

## Phase 2: Bug 2 - Deal Page Missing HubSpot Icon (Priority: P1)

- [ ] T002 [US2] In `src/pages/Dashboard.tsx`, capture `crmProviderId` from the `368E0B86` API response and store in state
- [ ] T003 [US2] In `src/pages/Dashboard.tsx`, set `providerid` on each deal object from the captured `crmProviderId`
- [ ] T004 [US2] In `src/components/tabs/TabManager.tsx`, include `crmRedirectUrl` and `providerId` in the deal tab data object

## Phase 3: Bug 3 - Contact Org Chart Title Empty (Priority: P1)

- [ ] T005 [US3] In `src/components/tabs/TabManager.tsx`, include `designation` in the contact tab data object
- [ ] T006 [US3] In `src/components/tabs/TabContent.tsx`, pass the `designation` prop from tab data to ContactTabularView
- [ ] T007 [US3] In `src/components/contact/ContactTabularView.tsx`, add `currentWork?.position || currentWork?.role` as fallback in the title computation at line 1110

## Phase 4: Validation

- [ ] T008 Run `npx tsc --noEmit` to verify no type errors
- [ ] T009 Run `npm run build` to verify clean build
