# Quickstart: Add appVersion to Org Chart API Calls

**Branch**: `001-orgchart-appversion` | **Date**: 2026-04-15

---

## What Was Changed

Two org chart endpoints (`3F53259B` POST and `D1237EC4` DELETE) were missing the `appVersion` query parameter that all other endpoints in the project include. This fix adds it to all 5 call sites.

---

## Files Modified

| File | Change |
|------|--------|
| `src/components/company/orgChartComponents/OrgChart.tsx` | 3 URLs updated (lines 1277, 1333, 2293) |
| `src/components/contact/ContactTabularView.tsx` | 1 URL updated (line 1235) |
| `src/components/company/orgChartComponents/VisualOrgChart.tsx` | Import added + 1 URL updated (line 1665) |

---

## How to Verify

1. Open the app and navigate to a company's org chart.
2. Open browser DevTools → Network tab.
3. Trigger each of the 5 flows:

   | Flow | Action | Expected request |
   |------|--------|-----------------|
   | Add from default view | Click "Add to My Org Chart" on any person | `3F53259B?...&appVersion=X.X.X` |
   | Add from modal | Click add icon on toolbar → fill form → submit | `3F53259B?...&appVersion=X.X.X` |
   | Add from contact page | Open contact detail → click "Add to My Org Chart" | `3F53259B?...&appVersion=X.X.X` |
   | Add via drag-and-drop | Drag a contact onto the org chart canvas | `3F53259B?...&appVersion=X.X.X` |
   | Remove | Click "Remove from My Org Chart" | `D1237EC4?...&appVersion=X.X.X` |

4. Confirm `appVersion` is present in all 5 requests.
5. Confirm all flows still complete successfully (no regressions).

---

## Key Reference

```typescript
// @/lib/utils.ts:156
export function getAppVersionParam(): string {
  return `appVersion=${encodeURIComponent(appVersion.version)}`;
}
```

Usage pattern (append to existing query string):
```typescript
`${GoLang_Company_Url}/api/v1/3F53259B?x-client=${clientEnv}&${getAppVersionParam()}`
```
