# Data Model: Update Production API URLs

**Feature Branch**: `001-update-prod-urls`
**Date**: 2026-04-18

## Entities

### URL Mapping

Represents a one-to-one mapping between an old Azure domain and a new custom domain.

| Attribute | Description |
|-----------|-------------|
| `oldDomain` | The Azure-hosted domain to be replaced (e.g., `saleslife-core-api.azurewebsites.net`) |
| `newDomain` | The custom saleslife.ai domain (e.g., `prod.core.saleslife.ai`) |
| `protocol` | Always `https://` — preserved during replacement |
| `pathSuffix` | Optional URL path after domain (e.g., `/api/v1`, `/api/v2`) — preserved during replacement |

**Identity Rule**: Each `oldDomain` maps to exactly one `newDomain`. No duplicates or conflicts.

**Total Mappings**: 13

### Environment Variable

Represents a Vite environment variable that contains an API base URL.

| Attribute | Description |
|-----------|-------------|
| `name` | Variable name (e.g., `VITE_API_BASE_URL`, `VITE_CORE_API_BASE_URL`) |
| `value` | Full URL: `{protocol}{domain}{pathSuffix}` |
| `file` | Which `.env.*` file contains this variable |
| `isActive` | Whether the line is active (`true`) or commented out (`false`) |

**Relationships**:
- Each Environment Variable contains exactly one URL Mapping's domain in its `value`
- Multiple Environment Variables may reference the same domain (e.g., `saleslife-company-data` is used by both `VITE_COMPANY_API_BASE_URL` and `VITE_GOLANG_API_BASE_URL`)

### Source Code Reference

Represents a hardcoded URL string in TypeScript source code.

| Attribute | Description |
|-----------|-------------|
| `file` | Source file path (e.g., `src/pages/auth/Login.tsx`) |
| `line` | Line number where the URL appears |
| `isCommented` | Whether the line is in a comment (`true`/`false`) |
| `fullUrl` | Complete URL string including protocol, domain, and path |

## State Transitions

This feature has no runtime state transitions. It is a one-time migration:

```
[Old Azure URLs] → (find-and-replace) → [New Custom URLs]
```

No rollback mechanism needed — git history provides rollback via `git revert`.

## Affected Environment Variables (Production)

| Variable | Old Value | New Value |
|----------|-----------|-----------|
| `VITE_API_BASE_URL` | `https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net` | `https://prod.main.saleslife.ai` |
| `VITE_CORE_API_BASE_URL` | `https://saleslife-core-api.azurewebsites.net/api/v1` | `https://prod.core.saleslife.ai/api/v1` |
| `VITE_COMPANY_API_BASE_URL` | `https://saleslife-company-data.azurewebsites.net` | `https://prod.company.saleslife.ai` |
| `VITE_PERSON_API_BASE_URL` | `https://saleslife-person-data.azurewebsites.net` | `https://prod.person.saleslife.ai` |
| `VITE_GOLANG_API_BASE_URL` | `https://saleslife-company-data.azurewebsites.net/api/v1` | `https://prod.company.saleslife.ai/api/v1` |
| `VITE_PERSON_ENRICHMENT_API_BASE_URL` | `https://saleslife-person-data.azurewebsites.net/api/v2` | `https://prod.person.saleslife.ai/api/v2` |
| `VITE_NEO4J_API_BASE_URL` | `https://saleslife-neo4j-data.azurewebsites.net/api/v2` | `https://prod.neo4j.saleslife.ai/api/v2` |
| `VITE_FILE_SEARCH_API_URL` | `https://saleslife-file-search.azurewebsites.net` | `https://prod.filesearch.saleslife.ai` |
| `VITE_VIVI_AGENT_API_BASE_URL` | `https://saleslife-vivi-agent.azurewebsites.net` | `https://prod.viviagent.saleslife.ai` |
| `VITE_MEETINGS_DATA_API_BASE_URL` | `https://saleslife-meetings-data.azurewebsites.net` | `https://prod.meetings.saleslife.ai` |
| `VITE_DOCUMENTS_API_BASE_URL` | `https://saleslife-documents-api.azurewebsites.net` | `https://prod.documents.saleslife.ai` |
