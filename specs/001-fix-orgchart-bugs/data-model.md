# Data Model: Fix OrgChart & Contact Page Bugs

**Date**: 2026-03-20 | **Branch**: `001-fix-orgchart-bugs`

## Entities (No Schema Changes)

This feature is a bug-fix batch. No new entities or schema changes are needed. Below documents the existing entities relevant to the fixes.

### OrgChartPosition (existing — no changes)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier |
| fullName | string | Person's display name |
| title | string | Job title |
| email | string (optional) | Email address — **must be sent in My Org Chart API** |
| linkedInUrl | string (optional) | LinkedIn profile URL |
| managerId | string (optional) | ID of direct manager |
| reportsTo | string[] (optional) | IDs of board/investors this person reports to (used on CEO node) |
| nodeType | string | Node classification |
| isAlumni | boolean (optional) | Alumni status |
| externalId | string | Linked CRM contact ID |
| isInMyOrgChart | boolean (optional) | Whether person exists in user's My Org Chart |
| isInBuyingCommittee | boolean (optional) | Whether person exists in Buying Committee |

### API Payloads (changes marked)

#### Endpoint 3F53259B — Add to My Org Chart (POST)

**Current payload:**
```
domain, fullName, linkedInUrl, managerId, title, companyId
```

**Required payload (after fix):**
```
domain, fullName, email, linkedInUrl, managerId, title, companyId
```

Change: Add `email` field.

#### Endpoint CD6C61EF — Add to Buying Committee (POST) — No change needed

Already includes `email` field. Reference implementation for the fix.

### State Changes

| Component | State | Change |
|-----------|-------|--------|
| OrgChart.tsx | `topConnections` | Used to derive `isTopConnection` flag — no change to state itself |
| useOrgChart.ts | `selectedGroups` | Must reset when `domain` changes (not just `mode`) |
| Dashboard.tsx | `linkedInPostsApiResponse` | Must verify `contactId` match before restoring from cache |

### localStorage Changes

| Key | Current | After Fix |
|-----|---------|-----------|
| `org-chart-selected-groups` | Global — shared across all companies | Removed or ignored — groups reset per company via API defaults |
