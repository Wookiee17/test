# Research: Add appVersion to Org Chart API Calls

**Branch**: `001-orgchart-appversion` | **Date**: 2026-04-15

---

## Decision: `getAppVersionParam()` as the single source of truth

- **Decision**: Use `getAppVersionParam()` from `@/lib/utils` for all 5 call sites.
- **Rationale**: Already used by other endpoints in the project (`promptsApi.ts`). It reads from `@/version` and URL-encodes the string: `appVersion=${encodeURIComponent(appVersion.version)}`. No new utility needed.
- **Alternatives considered**: Inline the version string directly — rejected because it duplicates logic and diverges from the established project pattern.

---

## Decision: Import pattern for VisualOrgChart.tsx

- **Decision**: Add `getAppVersionParam` to the existing `@/lib/utils` import in `VisualOrgChart.tsx`.
- **Rationale**: The file already imports `{ API_BASE_URL, GoLang_Company_Url }` from `@/lib/utils`. Adding `getAppVersionParam` is a single-line change with no side effects.
- **Alternatives considered**: A separate import file — rejected as unnecessary complexity.

---

## Decision: No backend changes required

- **Decision**: Frontend-only change. No backend modifications.
- **Rationale**: The backend already accepts (or ignores) `appVersion` as a query parameter on these endpoints, consistent with how it handles other endpoints in the same service.
- **Alternatives considered**: N/A — confirmed by existing usage pattern across other endpoints.

---

## Decision: VisualOrgChart.tsx covers both org chart views

- **Decision**: Add `appVersion` to the VisualOrgChart call site regardless of `orgView` value (`'my'` vs `'default'`).
- **Rationale**: The conditional `orgView === 'my' ? '3F53259B' : '87B71232'` picks the endpoint; both endpoints benefit from the `appVersion` param.
- **Alternatives considered**: Add appVersion only when `orgView === 'my'` — rejected because `87B71232` (Default view) should also include it for consistency.

---

## Call Site Inventory

| File | Line | Endpoint | Import available? |
|------|------|----------|-------------------|
| `OrgChart.tsx` | 1277 | POST `3F53259B` | ✅ Already imported |
| `OrgChart.tsx` | 1333 | DELETE `D1237EC4` | ✅ Already imported |
| `OrgChart.tsx` | 2293 | POST `3F53259B` (modal) | ✅ Already imported |
| `ContactTabularView.tsx` | 1235 | POST `3F53259B` | ✅ Already imported |
| `VisualOrgChart.tsx` | 1665 | POST `3F53259B`/`87B71232` | ➕ Import added |
