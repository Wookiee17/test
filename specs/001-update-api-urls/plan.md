# Implementation Plan: Update API URLs from GCP Cloud Run to Azure App Service

**Branch**: `001-update-api-urls` | **Date**: 2026-03-31 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-update-api-urls/spec.md`

## Summary

Migrate all backend API base URLs from Google Cloud Run (`*-811039469089.europe-north1.run.app`) to Azure App Service (`*.azurewebsites.net`) across all environment configuration files and hardcoded references in source code. This is a direct find-and-replace operation with no functional, architectural, or data model changes.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Vite 5 (env var handling via `import.meta.env`)
**Storage**: N/A (no data changes)
**Testing**: Manual verification — build check (`npm run build`), grep verification for remaining GCP URLs
**Target Platform**: Web application (SPA)
**Project Type**: Web service (frontend SPA)
**Performance Goals**: N/A (no performance impact — same API contracts, different hosts)
**Constraints**: Must preserve all URL path suffixes exactly (`/api/v1`, `/api/v2`, `/documents/...`)
**Scale/Scope**: 4 env files + ~10 hardcoded URLs in ~5 source files

## Constitution Check

*GATE: Constitution is an unfilled template — no project-specific gates defined. Proceeding.*

## Project Structure

### Documentation (this feature)

```text
specs/001-update-api-urls/
├── plan.md              # This file
├── research.md          # URL mapping inventory and affected files
├── checklists/
│   └── requirements.md  # Spec quality checklist (already created)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (affected files)

```text
# Environment configuration files
.env.development         # Dev URLs → Azure dev
.env.staging             # Staging URLs → Azure staging
.env.production          # Prod URLs → Azure prod
.env.example             # Example/commented URLs → Azure equivalents

# Source files with hardcoded GCP URLs
src/api/downloadApi.ts                          # documents-api, file-search hardcoded URLs
src/api/filesApi.ts                             # file-search fallback URL
src/components/success/SuccessDetailView.tsx     # documents-api hardcoded URLs
src/components/meetings/SuccessCard.tsx          # documents-api hardcoded URLs
src/components/meetings/SuccessStoriesCard.tsx   # documents-api hardcoded URLs
```

**Structure Decision**: No new files or directories. This is purely modifying existing environment config and source files.

## Implementation Approach

### Phase 1: Environment File Updates

Update all 4 `.env.*` files with the URL mapping from the spec. Each service URL is replaced host-for-host while preserving path suffixes.

**URL Mapping (env files)**:

| Env Var | Environment | Old Host | New Host |
|---------|-------------|----------|----------|
| `VITE_VIVI_AGENT_API_BASE_URL` | dev | `saleslife-vivi-agent-dev-811039469089.europe-north1.run.app` | `saleslife-vivi-agent-dev.azurewebsites.net` |
| `VITE_VIVI_AGENT_API_BASE_URL` | staging | `saleslife-vivi-agent-st-811039469089.europe-north1.run.app` | `saleslife-vivi-agent-st.azurewebsites.net` |
| `VITE_VIVI_AGENT_API_BASE_URL` | prod | `saleslife-vivi-agent-811039469089.europe-north1.run.app` | `saleslife-vivi-agent.azurewebsites.net` |
| `VITE_PERSON_API_BASE_URL` | dev | `saleslife-person-data-dev-811039469089.europe-north1.run.app` | `saleslife-person-data-dev.azurewebsites.net` |
| `VITE_PERSON_API_BASE_URL` | staging | `saleslife-person-data-st-811039469089.europe-north1.run.app` | `saleslife-person-data-st.azurewebsites.net` |
| `VITE_PERSON_API_BASE_URL` | prod | `saleslife-person-data-811039469089.europe-north1.run.app` | `saleslife-person-data.azurewebsites.net` |
| `VITE_PERSON_ENRICHMENT_API_BASE_URL` | dev | `saleslife-person-data-dev-811039469089.europe-north1.run.app/api/v2` | `saleslife-person-data-dev.azurewebsites.net/api/v2` |
| `VITE_PERSON_ENRICHMENT_API_BASE_URL` | staging | `saleslife-person-data-st-811039469089.europe-north1.run.app/api/v2` | `saleslife-person-data-st.azurewebsites.net/api/v2` |
| `VITE_PERSON_ENRICHMENT_API_BASE_URL` | prod | `saleslife-person-data-811039469089.europe-north1.run.app/api/v2` | `saleslife-person-data.azurewebsites.net/api/v2` |
| `VITE_MEETINGS_DATA_API_BASE_URL` | dev | `saleslife-meetings-data-dev-811039469089.europe-north1.run.app` | `saleslife-meetings-data-dev.azurewebsites.net` |
| `VITE_MEETINGS_DATA_API_BASE_URL` | staging | `saleslife-meetings-data-st-811039469089.europe-north1.run.app` | `saleslife-meetings-data-st.azurewebsites.net` |
| `VITE_MEETINGS_DATA_API_BASE_URL` | prod | `saleslife-meetings-data-811039469089.europe-north1.run.app` | `saleslife-meetings-data.azurewebsites.net` |
| `VITE_CORE_API_BASE_URL` | dev | `saleslife-core-api-dev-811039469089.europe-north1.run.app/api/v1` | `saleslife-core-api-dev.azurewebsites.net/api/v1` |
| `VITE_CORE_API_BASE_URL` | staging | `saleslife-core-api-st-811039469089.europe-north1.run.app/api/v1` | `saleslife-core-api-st.azurewebsites.net/api/v1` |
| `VITE_CORE_API_BASE_URL` | prod | `saleslife-core-api-811039469089.europe-north1.run.app/api/v1` | `saleslife-core-api.azurewebsites.net/api/v1` |
| `VITE_COMPANY_API_BASE_URL` | dev | `saleslife-company-data-dev-811039469089.europe-north1.run.app` | `saleslife-company-data-dev.azurewebsites.net` |
| `VITE_COMPANY_API_BASE_URL` | staging | `saleslife-company-data-st-811039469089.europe-north1.run.app` | `saleslife-company-data-st.azurewebsites.net` |
| `VITE_COMPANY_API_BASE_URL` | prod | `saleslife-company-data-811039469089.europe-north1.run.app` | `saleslife-company-data.azurewebsites.net` |
| `VITE_GOLANG_API_BASE_URL` | dev | `saleslife-company-data-dev-811039469089.europe-north1.run.app/api/v1` | `saleslife-company-data-dev.azurewebsites.net/api/v1` |
| `VITE_GOLANG_API_BASE_URL` | staging | `saleslife-company-data-st-811039469089.europe-north1.run.app/api/v1` | `saleslife-company-data-st.azurewebsites.net/api/v1` |
| `VITE_GOLANG_API_BASE_URL` | prod | `saleslife-company-data-811039469089.europe-north1.run.app/api/v1` | `saleslife-company-data.azurewebsites.net/api/v1` |
| `VITE_NEO4J_API_BASE_URL` | all | `saleslife-neo4j-api-811039469089.europe-north1.run.app/api/v2` | `saleslife-neo4j-data.azurewebsites.net/api/v2` |

### Phase 2: Source Code Hardcoded URL Updates

Replace hardcoded GCP URLs in TypeScript/TSX source files with Azure equivalents:

| File | Old URL Pattern | New URL |
|------|----------------|---------|
| `src/api/downloadApi.ts` | `saleslife-file-search-dev-811039469089.europe-north1.run.app` | `saleslife-file-search-dev.azurewebsites.net` |
| `src/api/downloadApi.ts` | `saleslife-documents-api-811039469089.europe-north1.run.app` | `saleslife-documents-api.azurewebsites.net` |
| `src/api/filesApi.ts` | `saleslife-file-search-dev-811039469089.europe-north1.run.app` | `saleslife-file-search-dev.azurewebsites.net` |
| `src/components/success/SuccessDetailView.tsx` | `saleslife-documents-api-811039469089.europe-north1.run.app` | `saleslife-documents-api.azurewebsites.net` |
| `src/components/meetings/SuccessCard.tsx` | `saleslife-documents-api-811039469089.europe-north1.run.app` | `saleslife-documents-api.azurewebsites.net` |
| `src/components/meetings/SuccessStoriesCard.tsx` | `saleslife-documents-api-811039469089.europe-north1.run.app` | `saleslife-documents-api.azurewebsites.net` |

### Phase 3: Verification

1. `npm run build` — confirm no build errors
2. `grep -r "europe-north1.run.app" --include="*.ts" --include="*.tsx" --include=".env*"` — confirm zero matches for in-scope services
3. Verify all URL path suffixes preserved by manual inspection

### Out of Scope (explicitly excluded)

- `saleslife-stock-data-{env}` URLs (not in migration list)
- `saleslife-roleplay-api` hardcoded URLs in `ContactDetailPanel.tsx`, `contactDP.tsx`
- `.bak` and `.backup` files
- Spec documentation files (`specs/*/`)
- `.env` root file (developer's local config)

## Complexity Tracking

No complexity violations — this is a straightforward find-and-replace across config and source files.
