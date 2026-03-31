# Research: Update API URLs from GCP Cloud Run to Azure App Service

**Date**: 2026-03-31 | **Branch**: `001-update-api-urls`

## Affected Files Inventory

### Environment Files

| File | GCP URLs Found | Status |
|------|---------------|--------|
| `.env.development` | 8 URLs (core-api, company-data, person-data, golang, person-enrichment, neo4j, stock-data, vivi-agent, meetings-data) | Needs update |
| `.env.staging` | 8 URLs (same set as dev) | Needs update |
| `.env.production` | 8 URLs (same set, prod variants) | Needs update |
| `.env.example` | 12+ URLs (includes commented-out variants for all envs) | Needs update |

### Source Files with Hardcoded GCP URLs

| File | Lines | URL Pattern | Purpose |
|------|-------|-------------|---------|
| `src/api/downloadApi.ts` | 87, 102, 116, 128, 141 | `saleslife-file-search-dev-*`, `saleslife-documents-api-*` | File download fallbacks and document download URLs |
| `src/api/filesApi.ts` | 12 | `saleslife-file-search-dev-*` | Fallback URL for file search API |
| `src/components/success/SuccessDetailView.tsx` | 146, 628, 692, 735 | `saleslife-documents-api-*` | Document list, upload, download, delete |
| `src/components/meetings/SuccessCard.tsx` | 235, 271 | `saleslife-documents-api-*` | Document download and list |
| `src/components/meetings/SuccessStoriesCard.tsx` | 182, 240 | `saleslife-documents-api-*` | Document list and download |

### Out-of-Scope Files (GCP URLs present but not in migration list)

| File | URL Pattern | Reason Excluded |
|------|-------------|-----------------|
| `src/components/contact/ContactDetailPanel.tsx` | `saleslife-roleplay-api-*` | Roleplay API not in migration scope |
| `src/components/contact/contactDP.tsx` | `saleslife-roleplay-api-*` | Roleplay API not in migration scope |
| `src/components/contact/ContactDetailPanel.tsx.backup` | `saleslife-roleplay-api-*` | Backup file |
| `src/components/company/orgChartComponents/OrgChart.tsx.bak` | `saleslife-stock-data-*` | .bak file |
| `src/components/cards/OrgChartCard.tsx.bak` | `saleslife-stock-data-*` | .bak file |
| Various `specs/*` files | Multiple patterns | Documentation only |

## Decisions

### Decision 1: Neo4j service name change
- **Decision**: Update `neo4j-api` to `neo4j-data` in the Azure URL as specified
- **Rationale**: The user explicitly mapped `saleslife-neo4j-api-*` → `saleslife-neo4j-data.*`, indicating the Azure service was deployed under a different name
- **Alternatives considered**: Keeping the same name — rejected because the Azure deployment uses `neo4j-data`

### Decision 2: Derived URLs follow parent service
- **Decision**: `VITE_GOLANG_API_BASE_URL` and `VITE_PERSON_ENRICHMENT_API_BASE_URL` are updated because they share hosts with `company-data` and `person-data` respectively
- **Rationale**: These env vars use the same base domain as their parent service, just with different path suffixes. The host is changing, so they must change too.
- **Alternatives considered**: None — this is required for correctness

### Decision 3: Stock data and file search URLs excluded
- **Decision**: `saleslife-stock-data-*` and `saleslife-file-search-*` GCP URLs are not in scope
- **Rationale**: User did not include these services in the migration mapping. File search in `.env.development` and `.env.staging` already points to Azure.
- **Alternatives considered**: Including them proactively — rejected because user's migration list is authoritative

### Decision 4: Hardcoded documents-api and file-search URLs in source code
- **Decision**: Update hardcoded `saleslife-documents-api-*` URLs to Azure. Update hardcoded `saleslife-file-search-dev-*` fallback URLs to Azure.
- **Rationale**: `documents-api` is explicitly in the migration scope. `file-search-dev` in source code is a hardcoded fallback that should match the env file value.
- **Alternatives considered**: Only updating env files — rejected because hardcoded URLs would still point to GCP
