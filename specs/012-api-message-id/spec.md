# Feature Specification: API Message ID Enhancement

**Feature Branch**: `012-api-message-id`  
**Created**: February 6, 2026  
**Status**: Draft  
**Input**: User description: "Add X-Message-Id header with random UUID generation for APIs BB176C3D and 2FFCDDD8, and remove session_id from payload for BB176C3D"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - API Message Tracking (Priority: P1)

System administrators need to track and trace API requests through the system for debugging and monitoring purposes. Each API call should have a unique identifier that flows through the request lifecycle.

**Why this priority**: Critical for system observability and debugging capabilities

**Independent Test**: Can be fully tested by making API calls and verifying unique X-Message-Id headers are present in both BB176C3D and 2FFCDDD8 endpoints

**Acceptance Scenarios**:

1. **Given** a user initiates a chat query, **When** the BB176C3D API is called, **Then** the request includes a unique X-Message-Id header with UUID format
2. **Given** a user searches files, **When** the 2FFCDDD8 API is called, **Then** the request includes a unique X-Message-Id header with UUID format
3. **Given** multiple API calls are made, **When** examining the headers, **Then** each call has a different X-Message-Id value

---

### User Story 2 - API Payload Optimization (Priority: P1)

System performance needs to be optimized by removing redundant data from API request payloads. The session_id should be passed as a header instead of payload data for consistency with other APIs.

**Why this priority**: Important for API consistency and performance optimization

**Independent Test**: Can be fully tested by examining BB176C3D API requests to confirm session_id is moved from payload to headers

**Acceptance Scenarios**:

1. **Given** a user submits a chat query, **When** the BB176C3D API request is made, **Then** the payload does not contain session_id field
2. **Given** a user submits a chat query, **When** the BB176C3D API request is made, **Then** the session_id is passed in the X-Session-Id header
3. **Given** the 2FFCDDD8 API is called, **When** examining the request, **Then** the session_id remains in the X-Session-Id header (unchanged)

---

### Edge Cases

- What happens when UUID generation fails?
- How does system handle API calls when session_id is missing or invalid?
- What occurs if X-Message-Id header is too long or malformed?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST generate a random UUID for each API call to BB176C3D
- **FR-002**: System MUST include the generated UUID in the X-Message-Id header for BB176C3D requests
- **FR-003**: System MUST generate a random UUID for each API call to 2FFCDDD8
- **FR-004**: System MUST include the generated UUID in the X-Message-Id header for 2FFCDDD8 requests
- **FR-005**: System MUST remove session_id from the request payload for BB176C3D API
- **FR-006**: System MUST pass session_id in the X-Session-Id header for BB176C3D API (same as 2FFCDDD8)
- **FR-007**: System MUST use a reliable UUID generation library (uuid package already available)
- **FR-008**: System MUST ensure each API call generates a unique UUID (no collisions)

### Key Entities *(include if feature involves data)*

- **API Request**: Represents outgoing HTTP requests to backend services
  - Attributes: headers (including X-Message-Id, X-Session-Id), payload, endpoint
- **Message ID**: Unique identifier for tracking API requests
  - Attributes: UUID value, generation timestamp, associated endpoint

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of BB176C3D API calls include X-Message-Id header with valid UUID format
- **SC-002**: 100% of 2FFCDDD8 API calls include X-Message-Id header with valid UUID format
- **SC-003**: 0% of BB176C3D API calls contain session_id in the request payload
- **SC-004**: 100% of BB176C3D API calls pass session_id via X-Session-Id header
- **SC-005**: API request processing time remains unchanged (no performance degradation)
- **SC-006**: System maintains backward compatibility for all existing functionality
