# Feature Specification: Update Production API URLs

**Feature Branch**: `001-update-prod-urls`
**Created**: 2026-04-18
**Status**: Draft
**Input**: User description: "Update all production API URLs from Azure default domains to custom saleslife.ai domains across the entire application."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Production Environment URL Migration (Priority: P1)

As a developer deploying the application, all production API endpoints must resolve to the new custom `saleslife.ai` domains so that the application communicates with the correct backend services after the DNS migration.

**Why this priority**: This is the core deliverable. Without updating the production environment configuration, the application would fail to connect to APIs once the old Azure domains are deprecated.

**Independent Test**: Can be fully tested by building the application with `.env.production` and verifying all API base URLs resolve to `prod.*.saleslife.ai` domains. Delivers the primary migration value.

**Acceptance Scenarios**:

1. **Given** the application is built with production configuration, **When** any API call is made, **Then** the request URL uses a `prod.*.saleslife.ai` domain instead of `*.azurewebsites.net`
2. **Given** the `.env.production` file is loaded, **When** the developer inspects `VITE_API_BASE_URL`, **Then** it points to `https://prod.main.saleslife.ai`
3. **Given** the `.env.production` file is loaded, **When** the developer inspects all `VITE_*_API_*` variables, **Then** none contain `azurewebsites.net`

---

### User Story 2 - Environment File Consistency (Priority: P1)

As a developer, all environment files (`.env.development`, `.env.staging`, `.env.example`) must be updated to replace any production Azure URLs with the new custom domains so that configuration templates and shared environments stay consistent.

**Why this priority**: Inconsistent environment files cause confusion and deployment errors. Developers referencing `.env.example` or shared environments should see the current domain convention.

**Independent Test**: Can be tested by searching all `.env*` files for `azurewebsites.net` and confirming zero matches for the 13 production URLs being migrated.

**Acceptance Scenarios**:

1. **Given** the `.env.development` file, **When** it references a production URL from the migration list, **Then** it uses the corresponding `prod.*.saleslife.ai` domain
2. **Given** the `.env.staging` file, **When** it references a production URL from the migration list, **Then** it uses the corresponding `prod.*.saleslife.ai` domain
3. **Given** the `.env.example` file, **When** it contains commented-out production URLs from the migration list, **Then** they use the corresponding `prod.*.saleslife.ai` domain

---

### User Story 3 - Source Code Hardcoded URL Cleanup (Priority: P2)

As a developer, any hardcoded Azure production URLs in source code files (even if commented out) must be updated to the new domains so that commented code and fallback URLs do not reference deprecated domains.

**Why this priority**: While these are currently commented out, they represent documentation-in-code and potential copy-paste sources. Keeping them current prevents accidental use of deprecated URLs.

**Independent Test**: Can be tested by running a codebase-wide search for the 13 old Azure domains in all `.ts`, `.tsx`, and `.js` files and confirming zero matches.

**Acceptance Scenarios**:

1. **Given** `src/pages/auth/Login.tsx` contains a commented-out SAML login URL, **When** the migration is complete, **Then** the commented URL uses `prod.main.saleslife.ai` instead of the old Azure domain
2. **Given** `src/api/downloadApi.ts` contains commented-out document API references, **When** the migration is complete, **Then** they use `prod.documents.saleslife.ai` instead of the old Azure domain

---

### User Story 4 - Specification Documentation Update (Priority: P3)

As a team member reviewing specs, any existing specification documents that reference the old production URLs should be updated so that documentation stays accurate and does not confuse future readers.

**Why this priority**: Documentation consistency is important but lower priority than functional changes. Spec documents under `specs/001-update-api-urls/` contain URL mapping tables that should reflect the new domains.

**Independent Test**: Can be tested by searching all files under `specs/` for the 13 old Azure domains and confirming zero matches.

**Acceptance Scenarios**:

1. **Given** specification documents reference old Azure production URLs, **When** the migration is complete, **Then** all references use the new `prod.*.saleslife.ai` domains

---

### Edge Cases

- What happens if a URL appears with a path suffix (e.g., `/api/v2`)? The domain portion must be replaced while preserving the path.
- What happens if a URL is partially matched (e.g., `saleslife-company-data` appears as a substring)? Only exact domain matches should be replaced.
- What happens with URLs that are commented out in code or env files? They should still be updated to maintain consistency.
- What happens with URLs not found in the codebase (e.g., `saleslife-health-check`, `saleslife-embedding-service`)? No action needed since they have no references; this is expected and not an error.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST replace `saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net` with `prod.main.saleslife.ai` in all files
- **FR-002**: System MUST replace `saleslife-vivi-agent.azurewebsites.net` with `prod.viviagent.saleslife.ai` in all files
- **FR-003**: System MUST replace `saleslife-person-data.azurewebsites.net` with `prod.person.saleslife.ai` in all files
- **FR-004**: System MUST replace `saleslife-neo4j-data.azurewebsites.net` with `prod.neo4j.saleslife.ai` in all files
- **FR-005**: System MUST replace `saleslife-meetings-data.azurewebsites.net` with `prod.meetings.saleslife.ai` in all files
- **FR-006**: System MUST replace `saleslife-health-check.azurewebsites.net` with `prod.healthcheck.saleslife.ai` in all files (if found)
- **FR-007**: System MUST replace `saleslife-graph-api.azurewebsites.net` with `prod.graph.saleslife.ai` in all files
- **FR-008**: System MUST replace `saleslife-file-search.azurewebsites.net` with `prod.filesearch.saleslife.ai` in all files
- **FR-009**: System MUST replace `saleslife-embedding-service.azurewebsites.net` with `prod.embeddingservice.saleslife.ai` in all files (if found)
- **FR-010**: System MUST replace `saleslife-documents-api.azurewebsites.net` with `prod.documents.saleslife.ai` in all files
- **FR-011**: System MUST replace `saleslife-core-api.azurewebsites.net` with `prod.core.saleslife.ai` in all files
- **FR-012**: System MUST replace `saleslife-company-data.azurewebsites.net` with `prod.company.saleslife.ai` in all files
- **FR-013**: System MUST replace `saleslife-analytics-data.azurewebsites.net` with `prod.analytics.saleslife.ai` in all files
- **FR-014**: System MUST preserve URL path suffixes (e.g., `/api/v1`, `/api/v2`) when replacing domains
- **FR-015**: System MUST preserve the `https://` protocol prefix when replacing domains
- **FR-016**: System MUST update both active and commented-out URL references
- **FR-017**: Application MUST build successfully after all URL replacements

### Key Entities

- **URL Mapping**: A one-to-one mapping between 13 old Azure domains and 13 new custom domains. Each mapping preserves the protocol prefix and any path suffixes.
- **Environment Configuration**: `.env.*` files that define API base URLs as `VITE_*` environment variables consumed by the Vite build system.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero occurrences of any of the 13 old Azure production domains remain in the codebase after migration
- **SC-002**: Application builds successfully with zero new errors after all URL replacements
- **SC-003**: All 13 URL mappings are correctly applied — each old domain maps to exactly one new domain
- **SC-004**: All URL path suffixes (e.g., `/api/v1`, `/api/v2`) are preserved intact after domain replacement
- **SC-005**: No unrelated code or configuration is modified during the migration

## Assumptions

- The new custom domains (`prod.*.saleslife.ai`) are already configured on the DNS/infrastructure side and will resolve correctly
- The backend services behind the new domains are identical to those behind the old Azure domains (no API changes)
- Staging and development environments that happen to reference production URLs should also be updated to the new domains
- The `saleslife-roleplay-api.azurewebsites.net` URL (found in env files but not in the migration list) should NOT be modified in this feature
- URLs that appear only in spec documentation (`specs/`) should also be updated for consistency
