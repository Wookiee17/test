# Implementation Plan: Company Page — People You Know Tile API Update

**Branch**: `5169-sal-637-pyk-update` | **Date**: 2026-06-09 | **Spec**: [spec.md](./spec.md)
**Jira**: SAL-637

## Summary

Replace the "People You Know" sub-tile on the Company Page with a new endpoint (`B2D1F9A3`) that returns only contacts with a completed meeting. The "My Contacts" sub-tile continues using the existing endpoint (`43EDAF7F`) unchanged. This requires threading a new `companyApiResponsePYK` prop through 4 files in the Company Page prop chain.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, native `fetch`, shadcn/ui Skeleton/Badge, Lucide React
**Storage**: No local persistence — response held in React `useState`
**Testing**: Manual browser testing + QA sign-off (Playwright E2E gated on SAL-630 backend deploy)
**Target Platform**: Web (Chrome/Edge, same as existing Company Page)
**Project Type**: Frontend feature flag swap — no new components, no new types
**Performance Goals**: Same as existing — two independent fetches on company page load
**Constraints**: Change scoped to Company Page only; zero regressions on Deal/Meeting/Contact pages
**Scale/Scope**: 4 source files modified + 4 spec artifacts

## Constitution Check

Constitution template is unpopulated — no project-specific gates to enforce. Standard SalesLife coding standards (CLAUDE.md Section 5) apply:
- Native `fetch` with `authToken` header ✅
- No axios ✅
- Tailwind/shadcn for any UI ✅
- No new Context providers ✅
- `config` from `src/config/env.ts` for base URLs ✅ (`GoLang_API_BASE_URL` is used inline in Dashboard.tsx per existing pattern)

## Project Structure

### Documentation (this feature)

```text
specs/5169-sal-637-pyk-update/
├── plan.md              ← this file
├── research.md          ← Phase 0 complete
├── data-model.md        ← Phase 1 complete
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (files changed)

```text
src/pages/Dashboard.tsx
  └─ Add companyApiResponsePYK state
  └─ Add B2D1F9A3 fetch
  └─ Add pyk: false to companyApiErrors
  └─ Thread companyApiResponsePYK at all Company Page call sites

src/components/company/CompanyTabWrapper.tsx
  └─ Add companyApiResponsePYK to companyData interface

src/components/tabs/TabContent.tsx
  └─ Add companyApiResponsePYK to companyData type + pass-through

src/components/company/CompanyTabularView.tsx
  └─ Add companyApiResponsePYK prop
  └─ Derive pykData from it
  └─ Wire People You Know card to pykData

src/components/tabs/TabManager.tsx  (if it carries companyData — confirm at impl time)
```

### Files NOT changed

```text
src/components/cards/PeopleYouKnowCard.tsx      — display component unchanged
src/types/index.ts                              — types unchanged (same response shape)
src/components/deal/DealTabWrapper.tsx          — old endpoint unchanged
src/components/contact/ContactTabWrapper.tsx    — old endpoint unchanged
src/components/meetings/MeetingTabWrapper.tsx   — old endpoint unchanged
```

## Implementation Phases

### Phase A — Dashboard.tsx changes

**Goal**: Add new state, new fetch, and extend error tracking.

1. Add state (near line 531):
   ```typescript
   const [companyApiResponsePYK, setCompanyApiResponsePYK] =
     useState<PeopleYouKnowResponse | null>(null);
   ```

2. Extend `companyApiErrors` initial value (line 363) with `pyk: false`.

3. Add new fetch alongside existing `setPeopleYouKnowPromise` (after line 4838):
   ```typescript
   const setPYKPromise = fetch(
     `${GoLang_API_BASE_URL}/B2D1F9A3?domain=${domain}&x-client=saleslife`,
     {
       method: "GET",
       headers: {
         accept: "application/json",
         authToken: localStorage.getItem("authToken") || "",
       },
     }
   ).then(async (response) => {
     if (!response.ok) {
       console.error(`People You Know (PYK) HTTP error! status: ${response.status}`);
       setCompanyApiErrors((prev) => ({ ...prev, pyk: true }));
       return null;
     }
     const text = await response.text();
     if (!text || text.trim() === '') {
       console.log('People You Know (PYK) response was empty');
       return null;
     }
     try {
       const data = JSON.parse(text);
       setCompanyApiResponsePYK(data);
       return data;
     } catch (error) {
       console.error('Error parsing People You Know (PYK) JSON:', error);
       return null;
     }
   });
   ```

4. Include `setPYKPromise` in the `Promise.all` / fetch array (near line 4948).

5. Reset `companyApiResponsePYK` and `companyApiErrors.pyk` when a new company is selected (wherever `companyApiResponsePeopleYouKnow` is reset — same location).

6. Thread `companyApiResponsePYK` at all Company Page call sites:
   - Line 9605-9606: Add `companyApiResponsePYK` inside `companyData` object
   - Line 9759: Add as direct prop if CompanyTabularView is rendered directly
   - Lines 9832-9833, 10124, 10960-10961: Same — add alongside `companyApiResponsePeopleYouKnow`

### Phase B — Prop interface updates

**Goal**: Add `companyApiResponsePYK` to the `companyData` type in each intermediate component.

1. **`src/components/company/CompanyTabWrapper.tsx`** (line 22 area):
   Add `companyApiResponsePYK: PeopleYouKnowResponse | null;` to `companyData` interface.
   Forward it to TabManager or CompanyTabularView (wherever it currently passes `companyApiResponsePeopleYouKnow`).

2. **`src/components/tabs/TabContent.tsx`** (line 26 area):
   Add `companyApiResponsePYK: PeopleYouKnowResponse | null;` to the inline `companyData` type.
   Pass `companyApiResponsePYK={companyData.companyApiResponsePYK}` alongside the existing prop at line 143.

3. **`src/components/tabs/TabManager.tsx`** (if it carries `companyApiResponsePeopleYouKnow`):
   Same addition — add to props interface and forward through.

### Phase C — CompanyTabularView consumer

**Goal**: Wire the People You Know card to the new data source.

1. Add `companyApiResponsePYK: PeopleYouKnowResponse | null;` to `CompanyTabularViewProps` (line 191 area).

2. Destructure it in the component (line 408 area):
   ```typescript
   companyApiResponsePYK,
   ```

3. Derive pykData (alongside existing `peopleYouKnowData` at line 692):
   ```typescript
   const pykData = companyApiResponsePYK?.data;
   ```

4. Update the "People You Know" card (lines 1164–1174):
   ```typescript
   // BEFORE
   data={(peopleYouKnowData?.contacts ?? []).filter((c) => !c.is_contact)}
   isLoading={isNewCompanyLoading && !companyApiResponsePeopleYouKnow}
   error={companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null}

   // AFTER
   data={(pykData?.contacts ?? []).filter((c) => !c.is_contact)}
   isLoading={isNewCompanyLoading && !companyApiResponsePYK}
   error={companyApiErrors?.pyk ? "Could not load contacts" : null}
   ```

5. The "My Contacts" card (lines 1152–1162) and both `CustomPeopleYouKnowCard` usages (lines 1544–1550, 1881–1894) remain on `peopleYouKnowData` — **no changes**.

## Verification Checklist

- [ ] Navigate to a company page — People You Know tile shows only contacts with completed meetings
- [ ] Navigate to the same company page — My Contacts tile unchanged (shows all CRM contacts)
- [ ] Navigate to a Deal page — People You Know tile unaffected (still 43EDAF7F)
- [ ] Navigate to a Meeting detail — People You Know tile unaffected
- [ ] API failure for B2D1F9A3 → People You Know shows error state; My Contacts unaffected
- [ ] API failure for 43EDAF7F → My Contacts shows error state; People You Know unaffected
- [ ] Empty array from B2D1F9A3 → "No contacts found" empty state in People You Know
- [ ] Browser console: zero unhandled errors during all above scenarios
- [ ] TypeScript: `npx tsc --noEmit` passes with zero new errors

## Complexity Tracking

No constitution violations. Change is additive (new state + new fetch + prop threading) with no new abstractions.
