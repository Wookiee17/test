# Research: Update Production API URLs

**Feature Branch**: `001-update-prod-urls`
**Date**: 2026-04-18

## URL Inventory Audit

### Decision: Complete codebase scan for all 13 Azure domains
**Rationale**: Exhaustive grep ensures zero missed references.
**Alternatives considered**: Manual file-by-file review (rejected — error-prone at scale).

### Findings

| Old Domain | Files Found | Status |
|-----------|-------------|--------|
| `saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net` | `.env.production`, `Login.tsx` | Active in production env + source |
| `saleslife-vivi-agent.azurewebsites.net` | `.env.production` | Active in production env |
| `saleslife-person-data.azurewebsites.net` | `.env.production`, `.env.example` | Active + commented example |
| `saleslife-neo4j-data.azurewebsites.net` | `.env.production`, `.env.staging`, `.env.development`, `.env.example` | Active across all envs |
| `saleslife-meetings-data.azurewebsites.net` | `.env.production`, `.env.example` | Active + commented example |
| `saleslife-health-check.azurewebsites.net` | None | Not in codebase |
| `saleslife-graph-api.azurewebsites.net` | `specs/001-update-api-urls/spec.md` | Spec docs only |
| `saleslife-file-search.azurewebsites.net` | `.env.production` | Active in production env |
| `saleslife-embedding-service.azurewebsites.net` | None | Not in codebase |
| `saleslife-documents-api.azurewebsites.net` | `.env.production`, `.env.example`, `downloadApi.ts` | Commented out everywhere |
| `saleslife-core-api.azurewebsites.net` | `.env.production`, `.env.example` | Active + commented example |
| `saleslife-company-data.azurewebsites.net` | `.env.production`, `.env.example` | Active + commented example |
| `saleslife-analytics-data.azurewebsites.net` | `specs/001-update-api-urls/spec.md` | Spec docs only |

### Out-of-Scope URL Identified

**`saleslife-roleplay-api.azurewebsites.net`** found in `.env.production`, `.env.staging`, `.env.development`, `.env.example`.
**Decision**: Do NOT modify — not in the 13-URL migration list.
**Rationale**: User explicitly provided 13 specific URLs; roleplay-api was not included.

## Environment File Patterns

### Decision: Replace domain portion only, preserve paths
**Rationale**: URLs like `saleslife-neo4j-data.azurewebsites.net/api/v2` must become `prod.neo4j.saleslife.ai/api/v2`.
**Alternatives considered**: Full URL replacement (rejected — path suffixes vary per env variable).

### Decision: Dev and staging neo4j URLs point to production neo4j
**Rationale**: Both `.env.development` and `.env.staging` currently use `saleslife-neo4j-data.azurewebsites.net` (the production neo4j service). This is intentional — dev/staging share the production neo4j instance. Replace with `prod.neo4j.saleslife.ai`.
**Alternatives considered**: None — this preserves existing behavior.

## Source Code Hardcoded URLs

### Decision: Update all references including commented-out code
**Rationale**: Commented code serves as documentation and copy-paste source. Stale URLs cause confusion.
**Alternatives considered**: Delete commented code instead (rejected — preserves developer intent/context).

## NEEDS CLARIFICATION Resolution

No NEEDS CLARIFICATION items were identified. All URL mappings are explicitly provided and all file locations are confirmed via codebase scan.
