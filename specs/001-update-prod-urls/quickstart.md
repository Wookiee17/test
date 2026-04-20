# Quickstart: Update Production API URLs

**Feature Branch**: `001-update-prod-urls`
**Date**: 2026-04-18

## Overview

Replace 13 Azure production domains with custom `prod.*.saleslife.ai` domains. Pure string replacement — no logic changes.

## Prerequisites

- On branch `001-update-prod-urls`
- Clean working tree (`git status` shows no uncommitted changes)
- Project builds successfully (`npm run build`)

## Implementation Steps

### Step 1 — Update `.env.production`

Replace each old domain with its new counterpart. **Preserve path suffixes.**

```
saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net → prod.main.saleslife.ai
saleslife-core-api.azurewebsites.net → prod.core.saleslife.ai
saleslife-company-data.azurewebsites.net → prod.company.saleslife.ai
saleslife-person-data.azurewebsites.net → prod.person.saleslife.ai
saleslife-neo4j-data.azurewebsites.net → prod.neo4j.saleslife.ai
saleslife-file-search.azurewebsites.net → prod.filesearch.saleslife.ai
saleslife-vivi-agent.azurewebsites.net → prod.viviagent.saleslife.ai
saleslife-meetings-data.azurewebsites.net → prod.meetings.saleslife.ai
saleslife-documents-api.azurewebsites.net → prod.documents.saleslife.ai
```

**Do NOT touch**: `saleslife-roleplay-api.azurewebsites.net` (out of scope)

### Step 2 — Update `.env.staging` and `.env.development`

Only `VITE_NEO4J_API_BASE_URL` needs updating in both files:
```
saleslife-neo4j-data.azurewebsites.net → prod.neo4j.saleslife.ai
```

### Step 3 — Update `.env.example`

Replace all commented-out production URL references:
```
saleslife-company-data.azurewebsites.net → prod.company.saleslife.ai
saleslife-person-data.azurewebsites.net → prod.person.saleslife.ai
saleslife-neo4j-data.azurewebsites.net → prod.neo4j.saleslife.ai
saleslife-meetings-data.azurewebsites.net → prod.meetings.saleslife.ai
saleslife-documents-api.azurewebsites.net → prod.documents.saleslife.ai
```

**Do NOT touch**: `saleslife-roleplay-api.azurewebsites.net` (out of scope)

### Step 4 — Update source code

**`src/pages/auth/Login.tsx`** (line ~435):
```
saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net → prod.main.saleslife.ai
```

**`src/api/downloadApi.ts`** (lines ~118, ~147):
```
saleslife-documents-api.azurewebsites.net → prod.documents.saleslife.ai
```

### Step 5 — Update spec documentation

Replace old domains in `specs/001-update-api-urls/` files (spec.md, plan.md, tasks.md).

### Step 6 — Verify

1. **Build**: `npm run build` — must succeed
2. **Audit**: Search for remaining old domains:
   ```bash
   grep -r "saleslifeprod-c3fbe4ahcygbfjg7\|saleslife-vivi-agent\.azure\|saleslife-person-data\.azure\|saleslife-neo4j-data\.azure\|saleslife-meetings-data\.azure\|saleslife-health-check\.azure\|saleslife-graph-api\.azure\|saleslife-file-search\.azure\|saleslife-embedding-service\.azure\|saleslife-documents-api\.azure\|saleslife-core-api\.azure\|saleslife-company-data\.azure\|saleslife-analytics-data\.azure" .
   ```
   Expected: zero matches (excluding `specs/001-update-prod-urls/` itself)

## Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Build with `.env.production` | Success, no errors |
| Grep for old domains in `.env.*` | Only `saleslife-roleplay-api` matches |
| Grep for old domains in `src/` | Zero matches |
| Inspect `VITE_CORE_API_BASE_URL` in `.env.production` | `https://prod.core.saleslife.ai/api/v1` (path preserved) |
| Inspect `VITE_NEO4J_API_BASE_URL` in `.env.staging` | `https://prod.neo4j.saleslife.ai/api/v2` (path preserved) |
