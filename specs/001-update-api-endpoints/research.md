# Research: Update Company Knowledge Base API Endpoints

**Date**: 2026-04-02
**Branch**: `001-update-api-endpoints`

## Findings

### Decision: All endpoints isolated in one file

- **Decision**: `KnowledgeDetailView.tsx` is the only file containing all 4 old endpoint paths. No centralized endpoint registry exists for these routes.
- **Rationale**: Direct search across all `.ts` and `.tsx` files in `src/` confirmed single-file scope.
- **Alternatives considered**: Checked `src/lib/utils.ts`, `src/config/env.ts`, and all `src/api/` files — none reference these endpoints.

### Decision: Base URL variable is `GoLang_API_BASE_URL2`

- **Decision**: The component imports `GoLang_API_BASE_URL2` from `@/lib/utils` as the base URL for all 4 endpoints. This is correct and unchanged.
- **Rationale**: The new GUID paths are appended directly to the same base URL — no base URL change needed.
- **Alternatives considered**: N/A — base URL is not changing.

### Decision: Remove `orgId` from GET and POST save-answer URLs

- **Decision**: The `localStorage.getItem('orgId')` path segment is removed from both the `/answer/{orgId}/{questionId}` and `/save-answer/{orgId}/{questionId}` URLs.
- **Rationale**: New API contract confirmed by curl examples — `orgId` is no longer a path parameter.
- **Alternatives considered**: Passing `orgId` as a query param or header — not required by the new API contract.

### Decision: No UI changes required

- **Decision**: Zero UI changes. Only fetch URLs are modified.
- **Rationale**: This is a pure backend endpoint migration. The request body shapes, response handling, and component rendering are all preserved.
- **Alternatives considered**: N/A.
