# Implementation Plan: Fix Home Page Account Navigation Loading

**Branch**: `001-fix-account-nav-load` | **Date**: 2026-03-30 | **Spec**: [spec.md](./spec.md)

## Summary

When clicking an account on the Vivi home page, `CrmPanel` calls `navigate('/a/{id}')` which triggers Dashboard's route `useEffect`. That effect tries to find the company in the local `companies` state, but when arriving from the home page that list may be empty. It then calls `fetchCompanies()` and immediately reads from the stale `companiesList` closure — so `company` remains `undefined`, `fetchCompanyData()` is never called, and the page stays blank. The fix is to use the **return value** of `fetchCompanies()` instead of the stale closure state variable.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, native fetch
**Storage**: N/A — in-memory React state only
**Testing**: Manual verification on dev server
**Target Platform**: Web SPA (Vite + React)
**Project Type**: Web application
**Performance Goals**: N/A — logic-only fix
**Constraints**: Must not change the company list click behavior; must not introduce additional API calls beyond what already happens
**Scale/Scope**: Two files — `Dashboard.tsx` route useEffect + potentially `CrmPanel.tsx` if navigation state is used

## Constitution Check

Constitution file is a blank template — no project-specific principles configured. No gate violations applicable.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-account-nav-load/
├── plan.md           ← this file
├── research.md       ← Phase 0 output
├── spec.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/pages/
└── Dashboard.tsx     ← primary fix (handleRouteParams / useEffect)

src/components/askVivi/home/
└── CrmPanel.tsx      ← no change needed (navigation is correct)
```

**Structure Decision**: Single-file fix in `Dashboard.tsx`. `CrmPanel.tsx` is correct — it navigates to `/a/{id}` which is the right pattern.

## Phase 0: Research

### Root Cause Analysis

**File**: `src/pages/Dashboard.tsx`

The large `useEffect` (lines 870–1471) watches `location.pathname` and calls `handleRouteParams()` on every navigation change. When the path is `/a/{id}`, this block executes (approx. lines 938–992):

```typescript
else if (companyId || isNewCompanyRoute) {
  const id = isNewCompanyRoute ? normalizedSegments[2] : companyId;

  // Early exit if same company already loaded
  if (selectedCompanyId === id && companyApiResponse) {
    return;
  }

  // 1. Try to find company in local state
  let company = companies.find((c) => c.id === id);

  if (!company) {
    // 2. Fetch companies list
    const fetchedCompanies = await fetchCompanies(1, true);
    // ❌ BUG: reads stale closure, not fetchedCompanies
    company = companiesList.find((c) => c.id === id);
  }

  if (company) {
    // Only reached if company was found — otherwise nothing happens
    fetchCompanyData(company.website, company.id, isNewCompanyRoute, true);
  }
}
```

**Bug**: After `await fetchCompanies(1, true)`, the code reads `companiesList` — a React state variable. Because React state updates are asynchronous, `companiesList` still holds its previous (empty or stale) value inside this closure. The return value `fetchedCompanies` is ignored. So `company` remains `undefined`, the `if (company)` block is skipped, and `fetchCompanyData()` is never called.

### Fix

Replace the stale `companiesList.find()` with the direct return value from `fetchCompanies()`:

```typescript
if (!company) {
  const fetchedCompanies = await fetchCompanies(1, true);
  // ✅ FIX: use returned value, not stale state
  company = fetchedCompanies?.find((c) => c.id === id);
}
```

**Prerequisite**: Confirm `fetchCompanies()` returns the fetched array. If it returns `void`, a secondary approach is needed (see Alternative below).

### Alternative (if fetchCompanies returns void)

Pass the company data through React Router navigation state from `CrmPanel`:

```typescript
// CrmPanel.tsx — pass minimal company data in nav state
navigate(`/a/${record.id}`, {
  state: { companyId: record.id, companyName: record.name }
});
```

Then in Dashboard's `handleRouteParams`, check `location.state` first before attempting the companies list lookup. However, this approach requires knowing `website`/`domain` which `CrmPanel` doesn't currently have — making the direct return value fix simpler and preferred.

### Decision

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Fix location | `Dashboard.tsx` `handleRouteParams` | Root cause is there; `CrmPanel` navigation is correct |
| Fix approach | Use `fetchedCompanies` return value | Simplest, most contained; avoids adding state to navigation |
| Fallback | Check `fetchCompanies` return type first | If it returns void, use navigation state approach |

## Phase 1: Design

### Change Specification

**File**: `src/pages/Dashboard.tsx` — inside `handleRouteParams`, the block handling `isNewCompanyRoute`:

**Before**:
```typescript
if (!company) {
  const fetchedCompanies = await fetchCompanies(1, true);
  company = companiesList.find((c) => c.id === id);
}
```

**After**:
```typescript
if (!company) {
  const fetchedCompanies = await fetchCompanies(1, true);
  company = (fetchedCompanies ?? companiesList).find((c) => c.id === id);
}
```

This is safe: if `fetchCompanies` returns a valid array, use it (fresh data); if it returns null/undefined (shouldn't happen but defensive), fall back to `companiesList`.

### Contracts

N/A — no API or external interface changes.

### Data Model

N/A — no new data structures.
