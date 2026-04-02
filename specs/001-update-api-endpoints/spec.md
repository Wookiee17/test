# Feature Specification: Update Company Knowledge Base API Endpoints

**Feature Branch**: `001-update-api-endpoints`
**Created**: 2026-04-02
**Status**: Draft
**Input**: User description: "Update company knowledge base API endpoints to new GUID-based paths"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Upload File to Company Knowledge Base (Priority: P1)

A sales rep uploads a PDF or document file to a company's knowledge base so the AI can answer questions about the company using that document as context.

**Why this priority**: File upload is a primary data ingestion method for the knowledge base. Without it, the knowledge base cannot be populated with document content.

**Independent Test**: Can be fully tested by uploading a file and verifying the upload succeeds without errors. Delivers value by enabling document-based knowledge base population.

**Acceptance Scenarios**:

1. **Given** a user is viewing a company detail page, **When** they upload a file to the knowledge base, **Then** the file is accepted and a success response is returned.
2. **Given** a user attempts to upload a file, **When** the upload completes, **Then** the knowledge base is updated with the file's content.
3. **Given** a user uploads a file, **When** an error occurs, **Then** a clear error message is shown.

---

### User Story 2 - Provide URL to Company Knowledge Base (Priority: P1)

A sales rep provides a website URL so the AI can scrape and index it as a knowledge source for the company.

**Why this priority**: URL ingestion is an equally important data ingestion method alongside file upload, enabling web-based knowledge base population.

**Independent Test**: Can be fully tested by submitting a URL and verifying the system acknowledges it. Delivers value by enabling web content as a knowledge source.

**Acceptance Scenarios**:

1. **Given** a user is viewing a company detail page, **When** they submit a URL to the knowledge base, **Then** the URL is accepted and a success response is returned.
2. **Given** a user submits a URL, **When** the submission completes, **Then** the knowledge base processes the URL content.
3. **Given** a user submits an invalid URL, **When** the submission fails, **Then** a clear error message is shown.

---

### User Story 3 - Save Answer for a Company Question (Priority: P2)

A sales rep manually provides or edits an answer to a specific question in the company's knowledge base questionnaire.

**Why this priority**: Saving answers is secondary to ingestion but necessary for structured Q&A data within the knowledge base.

**Independent Test**: Can be fully tested by saving an answer for a known question ID and verifying persistence. Delivers value by allowing manual knowledge capture.

**Acceptance Scenarios**:

1. **Given** a user is viewing a company's knowledge base questions, **When** they save an answer for a question, **Then** the answer is persisted successfully.
2. **Given** a user saves an answer with valid text, **When** the save completes, **Then** a success response is returned.
3. **Given** a user attempts to save an empty answer, **When** the submission is made, **Then** appropriate validation feedback is shown.

---

### User Story 4 - Get Answer for a Company Question (Priority: P2)

A sales rep retrieves the current answer for a specific question in the company's knowledge base questionnaire.

**Why this priority**: Retrieving answers is needed to display existing knowledge base data to users.

**Independent Test**: Can be fully tested by fetching an answer for a known question ID and verifying the correct data is returned.

**Acceptance Scenarios**:

1. **Given** a user opens a company knowledge base question, **When** the page loads, **Then** the existing answer is fetched and displayed.
2. **Given** an answer exists for a question, **When** it is retrieved, **Then** the correct answer text is shown.
3. **Given** no answer exists for a question, **When** it is retrieved, **Then** an empty or default state is displayed.

---

### Edge Cases

- What happens when a file upload exceeds size limits?
- How does the system handle a URL that is inaccessible or returns an error?
- What happens when a question ID does not exist in the knowledge base?
- How does the system behave when the auth token is expired or invalid?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST send file upload requests to the new `/A1B2C3D4` endpoint using multipart form-data with a `file` field.
- **FR-002**: The system MUST send URL submission requests to the new `/E5F6A7B8` endpoint using form-encoded body with a `url` field.
- **FR-003**: The system MUST send save-answer requests to the new `/C9D0E1F2/{question_id}` endpoint using form-encoded body with an `answer_text` field. The `company_id` is no longer included in the URL path.
- **FR-004**: The system MUST send get-answer requests to the new `/B3C4D5E6/{question_id}` endpoint. The `company_id` is no longer included in the URL path.
- **FR-005**: All requests MUST include the `authToken` header for authentication.
- **FR-006**: All old endpoint paths (`/company/upload-file`, `/company/provide-url`, `/company/save-answer/{company_id}/{question_id}`, `/company/answer/{company_id}/{question_id}`) MUST be replaced throughout the frontend codebase.
- **FR-007**: The `company_id` parameter MUST be removed from the save-answer and get-answer request URLs — it is no longer required by the API.

### Key Entities

- **File Upload**: A document (e.g., PDF) submitted to populate the company knowledge base.
- **URL Submission**: A web URL submitted to scrape and index as knowledge base content.
- **Question**: A knowledge base questionnaire item identified by a `question_id`.
- **Answer**: The text response associated with a specific question in the knowledge base.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All four knowledge base operations (upload file, provide URL, save answer, get answer) complete successfully using the new GUID-based endpoint paths.
- **SC-002**: Zero references to the old endpoint paths (`/company/upload-file`, `/company/provide-url`, `/company/save-answer`, `/company/answer`) remain in the frontend codebase after migration.
- **SC-003**: The `company_id` parameter is fully removed from the save-answer and get-answer request URLs, with no regression in functionality.
- **SC-004**: All existing knowledge base UI interactions continue to work without user-visible changes — the migration is transparent to end users.

## Assumptions

- The backend API has already been updated to serve the new GUID-based endpoints; this spec covers only the frontend migration.
- The `company_id` context, if still needed by the backend, is inferred server-side (e.g., via auth token) and does not need to be passed from the frontend.
- No UI changes are required — only the API call URLs and request parameters change.
- The request body structures and response shapes remain the same as before, except for the removed `company_id` path parameter.
- Authentication continues to use the existing `authToken` header pattern.
