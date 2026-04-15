# Data Model: Add appVersion to Org Chart API Calls

**Branch**: `001-orgchart-appversion` | **Date**: 2026-04-15

---

## appVersion Parameter

The `appVersion` query parameter is appended to API URLs. It is not a data entity — it is a read-only, stateless value derived from the project's version file at runtime.

| Property | Value |
|----------|-------|
| Parameter name | `appVersion` |
| Source | `@/version` (project version file) |
| Utility | `getAppVersionParam()` in `@/lib/utils.ts:156` |
| Format | `appVersion=<url-encoded-version-string>` |
| Scope | Query string (URL param) — not in request body or headers |

---

## Affected Endpoints

### POST `/api/v1/3F53259B` — AddContactToMyOrgChart

**Before**:
```
{GoLang_Company_Url}/api/v1/3F53259B?x-client={clientEnv}
```

**After**:
```
{GoLang_Company_Url}/api/v1/3F53259B?x-client={clientEnv}&appVersion={version}
```

### DELETE `/api/v1/D1237EC4` — RemoveContactFromMyOrgChart

**Before**:
```
{GoLang_Company_Url}/api/v1/D1237EC4?x-client={clientEnv}&id={id}&companyId={companyId}
```

**After**:
```
{GoLang_Company_Url}/api/v1/D1237EC4?x-client={clientEnv}&id={id}&companyId={companyId}&appVersion={version}
```

---

## No State Transitions

This change introduces no new state, no new data structures, and no changes to request bodies or response shapes. It is a pure URL construction change.
