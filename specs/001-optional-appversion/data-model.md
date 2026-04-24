# Data Model: Optional appVersion Query Parameter

**Branch**: `001-optional-appversion` | **Date**: 2026-04-10

---

## Overview

This feature has no new data model — it adds a query parameter to existing API calls. The relevant entity is the version string sourced from `src/version.ts`.

---

## Version Entity (existing — read-only)

**Source**: `src/version.ts`

| Field | Type | Example | Notes |
|-------|------|---------|-------|
| `version` | `string` | `"1.3.14-development"` | Used as `appVersion` query param value |
| `buildDate` | `string` | `"2026-04-10T00:00:00.000Z"` | Not used in this feature |
| `environment` | `"development" \| "staging" \| "production"` | `"production"` | Not used in this feature |

**Import path**: `import appVersion from "@/version"` (or relative `../../version`)

---

## Query Parameter Contract

| Parameter | Type | Required | Value Source | Example URL |
|-----------|------|----------|--------------|-------------|
| `appVersion` | `string` | No (optional) | `appVersion.version` from `src/version.ts` | `?appVersion=1.3.14-production` |

**Placement rules**:
- First query param: `?appVersion=1.3.14-production`
- Additional params: `?appVersion=1.3.14-production&otherParam=value`
- Already has params: append `&appVersion=1.3.14-production`

---

## Utility Helper (to be created)

**Location**: `src/lib/utils.ts` (existing file — add export)

```ts
// Returns the appVersion query string segment (always included)
export function getAppVersionParam(): string {
  return `appVersion=${encodeURIComponent(appVersion.version)}`;
}
```

This helper is imported at each of the 27 call sites to avoid repeating the import and encoding logic.

---

## Affected Files Summary

| File | Domain | Endpoint IDs | Action |
|------|--------|--------------|--------|
| `src/api/promptsApi.ts` | Prompts | F6G7H8I9, J0K1L2M3, + new ones | Add `getAppVersionParam()` to URL |
| `src/pages/Dashboard.tsx` | Contact | 29E47320 | Add `getAppVersionParam()` to URL |
| `src/components/askVivi/AskViviSimple.tsx` | Contact | 8D1FD405 | Add `getAppVersionParam()` to URL |
| `src/components/company/CompanyTabularView.tsx` | Contact | 8D1FD405 | Add `getAppVersionParam()` to URL |
| `src/components/company/orgChartComponents/OrgChart.tsx` | Contact | 8D1FD405 | Add `getAppVersionParam()` to URL |
| `src/components/cards/OrgChartCard.tsx` | Contact | 8D1FD405 | Add `getAppVersionParam()` to URL |
| `src/components/deal/DealView.tsx` | Contact | 8D1FD405 | Add `getAppVersionParam()` to URL |
| `src/components/contact/cards/ContactWorkCard.tsx` | Company | 1A2B3C4D | Add `getAppVersionParam()` to URL |
| `src/components/meetings/SuccessStoriesCard.tsx` | Success Story | DDD97359 | Add `getAppVersionParam()` to URL |
| `src/components/meetings/SoundBitesCard.tsx` | Soundbite | 87DA9B36 | Add `getAppVersionParam()` to URL |
| Email template components (to locate) | Email Templates | ET1A2B3C, ET4D5E6F, ETV2B3C4, ET5E6F7G, DET4D5E6, DET5E6F7 | Add `getAppVersionParam()` to URL |
| Contact/Company API files (to locate) | Contact/Company | 1DD34893, 374EAE39, 43523E35, D084B87D, B16D1E38 | Add `getAppVersionParam()` to URL |
| Prompt/LinkedIn/PromptType files (to locate) | Prompts/LinkedIn | I9J0K1L2, K1L2M3N4, PLIVE1A2, PORG1A2, L2M3N4O5, O5P6Q7R8, P6Q7R8S9, EE619E3E, 0B743D99 | Add `getAppVersionParam()` to URL |
