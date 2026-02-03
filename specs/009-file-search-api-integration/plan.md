# Implementation Plan: File Search API Integration with File Selection and Display

**Branch**: `009-file-search-api-integration` | **Date**: 2026-01-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/009-file-search-api-integration/spec.md`

## Summary

Integrate the file search API endpoint to display search results with conversation history and file sources. Users can view which files contain relevant information, select files to view details (filename, page number, excerpt, similarity score), and download files. The implementation focuses on displaying API responses in a user-friendly UI component that handles edge cases gracefully.

## Technical Context

**Language/Version**: TypeScript (React 18+)  
**Primary Dependencies**: React, Axios (or existing API client), TailwindCSS, Lucide Icons  
**Storage**: Session state (no persistence required)  
**Testing**: Vitest, React Testing Library, Playwright (E2E)  
**Target Platform**: Web browser (responsive design)  
**Project Type**: Frontend web application (SalesLife React app)  
**Performance Goals**: 2-second response display, 95% error-free interactions  
**Constraints**: <200ms component render time, graceful error handling for API failures  
**Scale/Scope**: Single feature component, 4 user stories, 13 functional requirements

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Status**: ✓ PASS - No constitution violations detected

The feature is a frontend-only React component integration with an existing API. No architectural constraints violated.

## Project Structure

### Documentation (this feature)

```text
specs/009-file-search-api-integration/
├── plan.md              # This file (implementation plan)
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (to be created)
├── data-model.md        # Phase 1 output (to be created)
├── quickstart.md        # Phase 1 output (to be created)
├── contracts/           # Phase 1 output (to be created)
├── checklists/
│   └── requirements.md  # Quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (existing SalesLife React application)

```text
src/
├── components/
│   ├── fileSearch/                          # NEW: File search feature
│   │   ├── FileSearchResults.tsx             # Main component
│   │   ├── ConversationHistory.tsx           # Conversation display
│   │   ├── FileSourcesList.tsx               # Sources list component
│   │   ├── FileDetailsPanel.tsx              # File details view
│   │   ├── FileDownloadButton.tsx            # Download functionality
│   │   ├── useFileSearch.ts                  # Custom hook for API calls
│   │   ├── fileSearchTypes.ts                # TypeScript types
│   │   └── fileSearch.test.tsx               # Component tests
│   └── [existing components...]
├── api/
│   ├── fileSearchApi.ts                      # NEW: File search API client
│   └── [existing API clients...]
├── services/
│   └── [existing services...]
└── [existing directories...]

tests/
├── integration/
│   └── fileSearch.integration.test.ts        # NEW: Integration tests
└── [existing tests...]
```

**Structure Decision**: Single feature component module within existing React application structure. New components are isolated in `src/components/fileSearch/` directory with dedicated API client in `src/api/`. This follows the existing SalesLife project structure and allows independent development and testing.

## Complexity Tracking

> No violations requiring justification - straightforward frontend feature integration

---

## Phase 0: Research & Clarifications

### Research Tasks

1. **API Response Structure Validation**
   - Confirm exact API endpoint format and response schema
   - Validate all field names and data types match specification
   - Document any additional fields or variations in responses

2. **File Download Handling**
   - Research best practices for handling download_url in React
   - Determine if downloads should open in new tab or trigger file download
   - Handle CORS and authentication for download URLs

3. **Timestamp Formatting**
   - Research user-friendly timestamp formatting libraries (date-fns, dayjs)
   - Determine timezone handling for created_at timestamps
   - Define locale-specific formatting rules

4. **Error Handling Patterns**
   - Research error handling patterns for API failures in React
   - Determine user-friendly error messages for common scenarios
   - Define retry logic for failed API calls

### Research Output

**research.md** will document:
- API response schema validation results
- Download URL handling approach
- Timestamp formatting strategy
- Error handling and user messaging approach
- Any deviations from specification with justification

---

## Phase 1: Design & Contracts

### Data Model (`data-model.md`)

**Entities to define:**

1. **SearchSession**
   - session_id: string (unique identifier)
   - file_ids: string[] (array of file identifiers)
   - messages: Message[] (conversation history)
   - created_at: ISO8601 timestamp

2. **Message**
   - role: "user" | "assistant"
   - content: string
   - created_at: ISO8601 timestamp
   - sources: FileSource[] | null

3. **FileSource**
   - file_id: string
   - filename: string
   - page_number: number | null
   - excerpt: string
   - similarity_score: number (0-100)
   - download_url: string

4. **UIState**
   - selectedFile: FileSource | null
   - isLoading: boolean
   - error: string | null
   - expandedMessageId: string | null

### API Contracts (`contracts/`)

**File: fileSearchApi.openapi.json**
- GET /api/file-search/{session_id}/{file_id}
  - Parameters: session_id, file_id
  - Response: SearchSession object
  - Error responses: 400, 401, 404, 500

**File: fileSearchTypes.ts**
- TypeScript interfaces for all entities
- Type guards for validation
- API response type definitions

### Quick Start (`quickstart.md`)

**Setup instructions:**
1. Import FileSearchResults component
2. Pass session_id and file_id as props
3. Handle onFileSelect callback
4. Style with TailwindCSS classes
5. Example usage with mock data

### Component Contracts

**FileSearchResults.tsx**
- Props: sessionId, fileId, onFileSelect?
- Returns: React component displaying full search results
- Handles loading, error, and success states

**ConversationHistory.tsx**
- Props: messages, onMessageSelect?
- Returns: Chronologically ordered message list
- Distinguishes user vs assistant messages

**FileSourcesList.tsx**
- Props: sources, onFileSelect
- Returns: Sorted file list (by similarity_score)
- Handles empty sources state

**FileDetailsPanel.tsx**
- Props: file, onDownload?
- Returns: Detailed file information view
- Handles optional page_number field

**FileDownloadButton.tsx**
- Props: downloadUrl, filename
- Returns: Download button with error handling
- Initiates file download on click

---

## Phase 2: Implementation Tasks

**Output**: tasks.md (generated by `/speckit.tasks`)

### Task Categories

1. **API Integration** (3-4 tasks)
   - Create fileSearchApi.ts client
   - Implement API error handling
   - Add request/response logging

2. **Component Development** (5-6 tasks)
   - Build FileSearchResults main component
   - Build ConversationHistory component
   - Build FileSourcesList component
   - Build FileDetailsPanel component
   - Build FileDownloadButton component
   - Create custom useFileSearch hook

3. **State Management** (2-3 tasks)
   - Implement component state management
   - Handle loading states
   - Handle error states

4. **Testing** (4-5 tasks)
   - Unit tests for each component
   - Integration tests for API calls
   - E2E tests for user workflows
   - Edge case testing

5. **UI/UX Polish** (2-3 tasks)
   - Responsive design implementation
   - Accessibility improvements
   - Performance optimization

6. **Documentation** (1-2 tasks)
   - Component documentation
   - API usage guide
   - Troubleshooting guide

---

## Next Steps

1. ✓ Specification complete (spec.md)
2. ✓ Implementation plan complete (this file)
3. → Run `/speckit.tasks` to generate detailed task breakdown
4. → Run `/speckit.implement` to begin implementation

**Estimated Effort**: 3-5 days for full implementation including testing
