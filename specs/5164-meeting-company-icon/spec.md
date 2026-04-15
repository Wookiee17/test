# Feature Specification: Meeting Company Icon

**Feature Branch**: `5164-meeting-company-icon`
**Created**: 2026-04-10
**Status**: Complete
**Input**: Display company logo/icon next to associated company name on meeting detail page using the company logo API endpoint.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Display Company Logo (Priority: P1)

A user opens a meeting detail page that has associated companies. The system fetches the company logo via the enrichment API (using the company's domain or LinkedIn URL) and displays it as a thumbnail next to the company name.

**Why this priority**: Core visual improvement — company logos provide instant brand recognition and improve the meeting detail page's usability.

**Independent Test**: Can be tested by opening any meeting with associated companies and verifying the logo appears.

**Acceptance Scenarios**:

1. **Given** a meeting with an associated company that has a domain, **When** the user opens the meeting detail, **Then** the company logo is fetched and displayed next to the company name.
2. **Given** a meeting with an associated company that has a LinkedIn URL, **When** the user opens the meeting detail, **Then** the company logo is fetched via LinkedIn URL and displayed.

---

### User Story 2 - Graceful Fallback (Priority: P1)

When the logo API returns no result or fails, the system displays a generic building icon as a fallback instead of showing a broken image or blank space.

**Why this priority**: Essential for a polished UX — not all companies will have logos available.

**Independent Test**: Can be tested by viewing a meeting with a company that has no logo data.

**Acceptance Scenarios**:

1. **Given** a meeting with a company that has no logo available, **When** the user opens the meeting detail, **Then** a Building icon is shown as the fallback.
2. **Given** the logo API returns an error, **When** the user opens the meeting detail, **Then** the fallback icon is displayed without any visible error.

---

### Edge Cases

- What happens when the company has neither domain nor LinkedIn URL? Logo fetch is skipped, fallback icon shown.
- What happens when the logo image URL is valid but the image fails to load? The `onError` handler hides the broken image, showing the fallback.
- What happens when the API returns an unexpected response format? The parsing logic handles multiple response shapes (`json.logo`, `json.data.logo`, `json.data.url`, `json.data` as string).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST fetch company logo via the enrichment API endpoint using domain or LinkedIn URL
- **FR-002**: System MUST display the fetched logo as a thumbnail (40x40px) next to the company name
- **FR-003**: System MUST show a Building icon fallback when no logo is available
- **FR-004**: System MUST handle image load errors gracefully by hiding the broken image
- **FR-005**: System MUST cache logo responses for 30 minutes to avoid redundant API calls
- **FR-006**: System MUST support both `domain` and `linkedin` as lookup parameters (either one sufficient)

### Key Entities

- **Company**: Associated company on a meeting — has `id`, `name`, `domain`, `linkedin`, `hasDeal`, `isDealSyncedToCrm`
- **Company Logo**: URL string returned by the enrichment API, displayed as an image thumbnail

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Company logos display correctly for companies that have logo data available via the API
- **SC-002**: Fallback icon displays within 1 second when no logo is available
- **SC-003**: No broken images or layout shifts visible to users on the meeting detail page
- **SC-004**: Logo API responses are cached, reducing redundant network calls on repeated page visits

## Implementation Notes

### Bug Fix Applied

The original implementation had a response parsing bug in `agendaApi.getCompanyLogo`:
- **Problem**: Code checked `json.success` which doesn't exist in the API response `{"logo": "url"}`, causing all logos to return `null`
- **Fix**: Removed `json.success` check, added `json.logo` as primary lookup to match actual API response format

### Type Fix Applied

- Added `linkedin?: string` to `CompanyModel` interface in `useMeetingCache.ts`
- Added `linkedin?: string` to inline `MeetingModel.companies` type in `types/index.ts`
