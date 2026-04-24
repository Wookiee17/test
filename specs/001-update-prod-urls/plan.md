# Implementation Plan: Update Production API URLs

**Branch**: `001-update-prod-urls` | **Date**: 2026-04-18 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-update-prod-urls/spec.md`

## Summary

Replace 13 Azure-hosted production API domains with new custom `prod.*.saleslife.ai` domains across all environment files, source code, and specification documentation. This is a pure domain find-and-replace with no logic changes — only URL strings are modified.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Vite 5 (environment variable resolution via `import.meta.env`)
**Storage**: N/A — no data layer changes
**Testing**: Manual build verification (`npm run build`), codebase grep for zero remaining old domains
**Target Platform**: Web application (browser)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A — no runtime impact
**Constraints**: Must not modify `saleslife-roleplay-api.azurewebsites.net` (out of scope)
**Scale/Scope**: 13 URL mappings across ~8 files, ~20 individual string replacements

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders — no project-specific gates defined. **PASS** (no violations possible).

## Project Structure

### Documentation (this feature)

```text
specs/001-update-prod-urls/
├── spec.md              # Feature specification (complete)
├── plan.md              # This file
├── research.md          # Phase 0 output — URL inventory & mapping
├── data-model.md        # Phase 1 output — URL mapping model
├── quickstart.md        # Phase 1 output — implementation guide
├── contracts/           # Phase 1 output — empty (no external contracts)
├── checklists/
│   └── requirements.md  # Spec quality checklist (complete)
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (files to modify)

```text
# Environment files (root)
.env.production          # 11 URL replacements (9 active, 2 commented)
.env.staging             # 1 URL replacement (neo4j)
.env.development         # 1 URL replacement (neo4j)
.env.example             # 6 URL replacements (mixed active/commented)

# Source code
src/pages/auth/Login.tsx       # 1 URL replacement (SAML login URL)
src/api/downloadApi.ts         # 2 URL replacements (commented-out documents API)

# Specification documentation
specs/001-update-api-urls/spec.md    # Old URL references in mapping tables
specs/001-update-api-urls/plan.md    # Old URL references
specs/001-update-api-urls/tasks.md   # Old URL references
```

**Structure Decision**: No new files or directories needed in `src/`. All changes are in-place string replacements within existing files.

## URL Mapping Reference

| # | Old Azure Domain | New Custom Domain |
|---|-----------------|-------------------|
| 1 | `saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net` | `prod.main.saleslife.ai` |
| 2 | `saleslife-vivi-agent.azurewebsites.net` | `prod.viviagent.saleslife.ai` |
| 3 | `saleslife-person-data.azurewebsites.net` | `prod.person.saleslife.ai` |
| 4 | `saleslife-neo4j-data.azurewebsites.net` | `prod.neo4j.saleslife.ai` |
| 5 | `saleslife-meetings-data.azurewebsites.net` | `prod.meetings.saleslife.ai` |
| 6 | `saleslife-health-check.azurewebsites.net` | `prod.healthcheck.saleslife.ai` |
| 7 | `saleslife-graph-api.azurewebsites.net` | `prod.graph.saleslife.ai` |
| 8 | `saleslife-file-search.azurewebsites.net` | `prod.filesearch.saleslife.ai` |
| 9 | `saleslife-embedding-service.azurewebsites.net` | `prod.embeddingservice.saleslife.ai` |
| 10 | `saleslife-documents-api.azurewebsites.net` | `prod.documents.saleslife.ai` |
| 11 | `saleslife-core-api.azurewebsites.net` | `prod.core.saleslife.ai` |
| 12 | `saleslife-company-data.azurewebsites.net` | `prod.company.saleslife.ai` |
| 13 | `saleslife-analytics-data.azurewebsites.net` | `prod.analytics.saleslife.ai` |

**Not in codebase** (no action needed): #6 (health-check), #9 (embedding-service)
**Only in spec docs**: #7 (graph-api), #13 (analytics-data)
**Out of scope**: `saleslife-roleplay-api.azurewebsites.net` — NOT modified

## Phase Roadmap

### Phase 1 — Production Environment (P1, US1)

Update `.env.production` — the primary deliverable.

**Files**: `.env.production`
**Changes**: 11 URL replacements (lines 5, 6, 7, 8, 9, 10, 12, 14, 20, 49, 52)
**Validation**: `grep -c "azurewebsites.net" .env.production` returns only `saleslife-roleplay-api` (1 match, out of scope)

### Phase 2 — Other Environment Files (P1, US2)

Update `.env.staging`, `.env.development`, `.env.example`.

**Files**: `.env.staging`, `.env.development`, `.env.example`
**Changes**:
- `.env.staging` line 12: neo4j URL
- `.env.development` line 12: neo4j URL
- `.env.example` lines 9, 10, 11, 19, 67, 75: company, golang, person, neo4j, meetings, documents URLs
**Validation**: `grep -c "azurewebsites.net" .env.*` — remaining matches should only be `saleslife-roleplay-api`

### Phase 3 — Source Code (P2, US3)

Update hardcoded URLs in TypeScript source files.

**Files**: `src/pages/auth/Login.tsx`, `src/api/downloadApi.ts`
**Changes**:
- Login.tsx line 435: SAML login URL domain replacement
- downloadApi.ts lines 118, 147: documents API fallback URL domain replacement
**Validation**: `grep -r "azurewebsites.net" src/` — zero matches for the 13 migration URLs

### Phase 4 — Specification Documentation (P3, US4)

Update old URL references in spec documentation.

**Files**: `specs/001-update-api-urls/spec.md`, `specs/001-update-api-urls/plan.md`, `specs/001-update-api-urls/tasks.md`
**Changes**: Replace all 13 old domain references with new domains
**Validation**: `grep -r "azurewebsites.net" specs/` — remaining matches should only be `saleslife-roleplay-api` or other non-migration URLs

### Phase 5 — Build Verification & Final Audit

**Actions**:
1. Run `npm run build` — must succeed with zero new errors
2. Run final codebase-wide grep for all 13 old domains — must return zero matches (excluding roleplay-api)
3. Verify path suffixes preserved (spot-check `/api/v1`, `/api/v2` URLs)

## Complexity Tracking

No constitution violations to justify — this is a minimal-complexity find-and-replace feature.
