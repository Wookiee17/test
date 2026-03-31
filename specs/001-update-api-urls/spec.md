# Feature Specification: Update API URLs from GCP Cloud Run to Azure App Service

**Feature Branch**: `001-update-api-urls`  
**Created**: 2026-03-31  
**Status**: Draft  
**Input**: Migrate all backend API base URLs from Google Cloud Run (`europe-north1.run.app`) to Azure App Service (`azurewebsites.net`) across all environments (development, staging, production).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Application connects to Azure-hosted APIs after URL migration (Priority: P1)

As a SalesLife user, when I use any feature of the application (contacts, companies, meetings, deals, Vivi agent, etc.), the application should seamlessly connect to the new Azure-hosted API endpoints instead of the old GCP Cloud Run endpoints, with no change in functionality or user experience.

**Why this priority**: This is the core migration — if the URLs are not updated, the application will fail to connect to backend services once they are moved to Azure.

**Independent Test**: Navigate through all major application sections (contacts, companies, meetings, deals, Vivi agent chat) and verify that API calls succeed and data loads correctly.

**Acceptance Scenarios**:

1. **Given** the application is running in development mode, **When** any API call is made, **Then** the request is sent to the corresponding `*.azurewebsites.net` development URL (not `europe-north1.run.app`)
2. **Given** the application is running in staging mode, **When** any API call is made, **Then** the request is sent to the corresponding `*.azurewebsites.net` staging URL
3. **Given** the application is running in production mode, **When** any API call is made, **Then** the request is sent to the corresponding `*.azurewebsites.net` production URL
4. **Given** the application is running in any environment, **When** a user performs any action (view contacts, view companies, attend meetings, use Vivi agent), **Then** all functionality works identically to before the migration

---

### User Story 2 - Hardcoded URLs in source code are migrated (Priority: P1)

As a developer, all hardcoded GCP Cloud Run URLs scattered throughout the source code (fallback URLs, documents API, etc.) should be updated to their Azure equivalents so that no request accidentally goes to the old infrastructure.

**Why this priority**: Hardcoded URLs bypass environment configuration, so they will continue pointing to GCP even after env file changes. This is equally critical as the env file updates.

**Independent Test**: Search the entire codebase for `europe-north1.run.app` and confirm zero matches in non-spec, non-backup source files.

**Acceptance Scenarios**:

1. **Given** a developer searches the source code for `europe-north1.run.app`, **When** excluding spec documentation and backup files, **Then** zero matches are found
2. **Given** the documents API is called (file download, upload, list, delete), **When** the request is made, **Then** it uses the Azure-hosted `saleslife-documents-api.azurewebsites.net` URL

---

### User Story 3 - Environment example file reflects new URLs (Priority: P2)

As a new developer onboarding to the project, the `.env.example` file should contain the updated Azure URLs so that local development setup uses the correct endpoints from the start.

**Why this priority**: Ensures new team members don't accidentally configure against decommissioned GCP endpoints.

**Independent Test**: Compare `.env.example` against `.env.development` to verify URL patterns are consistent and all point to Azure.

**Acceptance Scenarios**:

1. **Given** a developer copies `.env.example` to create a local `.env`, **When** they start the application, **Then** all API calls target Azure App Service URLs

---

### Edge Cases

- What happens if an Azure endpoint is temporarily unreachable? Existing error handling in the app should surface connection errors to the user as it does today — no change needed.
- What about URLs with path suffixes (e.g., `/api/v1`, `/api/v2`)? The path suffixes must be preserved exactly; only the host portion changes.
- What about the `VITE_GOLANG_API_BASE_URL` and `VITE_PERSON_ENRICHMENT_API_BASE_URL` which share base hosts with `company-data` and `person-data`? These must also be updated since their hosts are changing, while preserving their `/api/v1` and `/api/v2` path suffixes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: All environment files (`.env.development`, `.env.staging`, `.env.production`, `.env.example`) MUST have GCP Cloud Run URLs replaced with corresponding Azure App Service URLs
- **FR-002**: The following service URL mappings MUST be applied across all environments:

  | Service | GCP Pattern | Azure Pattern |
  |---------|------------|---------------|
  | Vivi Agent | `saleslife-vivi-agent-{env}-811039469089.europe-north1.run.app` | `saleslife-vivi-agent-{env}.azurewebsites.net` |
  | Person Data | `saleslife-person-data-{env}-811039469089.europe-north1.run.app` | `saleslife-person-data-{env}.azurewebsites.net` |
  | Meetings Data | `saleslife-meetings-data-{env}-811039469089.europe-north1.run.app` | `saleslife-meetings-data-{env}.azurewebsites.net` |
  | Core API | `saleslife-core-api-{env}-811039469089.europe-north1.run.app` | `saleslife-core-api-{env}.azurewebsites.net` |
  | Company Data | `saleslife-company-data-{env}-811039469089.europe-north1.run.app` | `saleslife-company-data-{env}.azurewebsites.net` |
  | Neo4j API | `saleslife-neo4j-api-811039469089.europe-north1.run.app` | `saleslife-neo4j-data.azurewebsites.net` |
  | Analytics Data | `saleslife-analytics-data-811039469089.europe-north1.run.app` | `saleslife-analytics-data.azurewebsites.net` |
  | Documents API | `saleslife-documents-api-811039469089.europe-north1.run.app` | `saleslife-documents-api.azurewebsites.net` |
  | Graph API | `saleslife-graph-api-811039469089.europe-north1.run.app` | `saleslife-graph-api.azurewebsites.net` |

- **FR-003**: Derived URLs that share the same host (e.g., `VITE_GOLANG_API_BASE_URL` sharing `company-data` host, `VITE_PERSON_ENRICHMENT_API_BASE_URL` sharing `person-data` host) MUST be updated to match their parent service's new Azure host while preserving path suffixes
- **FR-004**: All hardcoded GCP Cloud Run URLs in source code files (`*.ts`, `*.tsx`) MUST be replaced with their Azure equivalents
- **FR-005**: URL path suffixes (`/api/v1`, `/api/v2`, `/documents/...`, etc.) MUST be preserved unchanged during the migration
- **FR-006**: No new environment variables or configuration patterns should be introduced — this is a direct URL substitution

### Assumptions

- The Azure App Service endpoints are already deployed and functional, mirroring the same API contracts as the GCP Cloud Run services
- The `VITE_API_BASE_URL` (main .NET API at `saleslifedevelop/saleslifestaging/saleslifeprod-*.azurewebsites.net`) is NOT changing — it is already on Azure
- The `VITE_ROLEPLAY_API_BASE_URL` (`saleslife-roleplay-api.azurewebsites.net`) is NOT changing — it is already on Azure
- The `VITE_FILE_SEARCH_API_URL` in `.env.development` and `.env.staging` is already on Azure (`saleslife-file-search-dev/st.azurewebsites.net`) — only the `.env.example` commented-out GCP URLs need updating
- The `VITE_GOOGLE_AI_API_BASE_URL` (`cfddb2e8.1pageplus.com`) is NOT changing
- Stock data service URLs (`saleslife-stock-data-{env}`) were not listed in the migration scope — assumed to remain on GCP or be handled separately
- File search service URLs (`saleslife-file-search-{env}`) in `.env.example` comments were not listed in the migration scope
- Roleplay API hardcoded URLs in `ContactDetailPanel.tsx` and `contactDP.tsx` (`saleslife-roleplay-api-811039469089.europe-north1.run.app`) were not listed in the migration scope but are GCP URLs — assumed to be handled separately
- Neo4j service name changes from `neo4j-api` to `neo4j-data` as specified in the migration mapping

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero GCP Cloud Run URLs (`europe-north1.run.app`) remain in environment configuration files for the services listed in FR-002
- **SC-002**: Zero hardcoded GCP Cloud Run URLs remain in TypeScript/TSX source files for the services listed in FR-002
- **SC-003**: All application features (contacts, companies, meetings, deals, Vivi agent, documents) load data successfully when pointed at the new Azure endpoints
- **SC-004**: The application builds without errors after the URL changes
- **SC-005**: No API path suffixes are altered during the migration (verified by comparing before/after URL patterns)
