# Data Model: Fix "Add to My Org Chart" Race Condition

**Feature**: `5158-fix-orgchart-race`
**Date**: 2026-03-17

## State Variables (existing, no changes)

### `fetchedCompanyInfo`
- **Type**: `{ companyId: string; companyName: string; companyDomain: string } | null`
- **Initial value**: `null`
- **Set by**: useEffect (line 318) on API response or domain extraction
- **Used by**: `handleAddToOrgChart` callback (line 1064)

### `isAddToOrgChartDisabled`
- **Type**: `boolean`
- **Initial value**: `false`
- **Set by**: useEffect (line 318) based on company info availability
- **Used by**: ContactHeader component via props

### `lastFetchedOrgChartContactRef`
- **Type**: `React.MutableRefObject<{ id: string; domain: string } | null>`
- **Initial value**: `null`
- **Purpose**: Prevents duplicate API calls for the same contactId + domain combination
- **Fix**: Reset to `null` when API response is discarded by `active` flag

## API Contracts (existing, no changes)

### GET `7B2F4C19` — Fetch Company Info
- **URL**: `{API_BASE_URL}/7B2F4C19?contactId={contactId}&createIfMissing=true`
- **Auth**: `authToken` header
- **Response**: `{ company: { id, name, domain }, hasCompany: boolean, created: boolean }`

### POST `3F53259B` — Add to Org Chart
- **URL**: `{GoLang_Company_Url}/api/v1/3F53259B?x-client={clientEnv}`
- **Auth**: `authToken` header
- **Body**: `{ domain, fullName, linkedInUrl, managerId, title, contactId, companyId }`
- **409**: Already exists in org chart
