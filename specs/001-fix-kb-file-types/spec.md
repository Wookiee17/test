# Feature Specification: Fix Knowledge Base Accepted File Types

**Feature Branch**: `001-fix-kb-file-types`
**Created**: 2026-03-26
**Status**: Draft
**Input**: Bug fix: Knowledge Base file upload only accepts pdf, doc, docx, txt. Add support for md (Markdown) files. Full accepted list: pdf, word (.doc, .docx), excel (.xls, .xlsx), powerpoint (.ppt, .pptx), md, txt.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Upload Markdown File to Knowledge Base (Priority: P1)

A user wants to upload a `.md` (Markdown) file to a Knowledge Base group. Currently, the file input filter does not include `.md`, so the file either cannot be selected in the picker or is silently rejected. After the fix, `.md` files are accepted just like `.pdf` or `.txt`.

**Why this priority**: Markdown is a common format for technical documentation and internal knowledge articles. Blocking it prevents a natural upload workflow.

**Independent Test**: Open Knowledge Base, select a group, open the file picker — `.md` files should be selectable. Drop a `.md` file onto the upload area — it should be accepted and uploaded.

**Acceptance Scenarios**:

1. **Given** the Knowledge Base upload area is shown, **When** the user opens the file browser, **Then** `.md` files are visible and selectable in the picker.
2. **Given** a `.md` file is dropped onto the upload area, **When** the drop event fires, **Then** the file is accepted and the upload process begins.
3. **Given** a file type not in the accepted list (e.g. `.exe`), **When** selected or dropped, **Then** it is rejected as before.

---

### User Story 2 - Upload Excel and PowerPoint Files (Priority: P2)

A user wants to upload spreadsheets (.xls, .xlsx) or presentations (.ppt, .pptx) to the Knowledge Base. These file types should be selectable in the file picker and accepted on drop.

**Why this priority**: Sales teams often have pricing sheets and presentations they want available in the Knowledge Base.

**Independent Test**: Open the file picker in Knowledge Base upload area — Excel and PowerPoint files should be selectable.

**Acceptance Scenarios**:

1. **Given** the file picker is open, **When** browsing files, **Then** `.xls`, `.xlsx`, `.ppt`, and `.pptx` files are selectable.
2. **Given** an Excel or PowerPoint file is dropped, **When** the drop event fires, **Then** the file is accepted and the upload process begins.

---

### Edge Cases

- What if the backend rejects a file type the frontend accepts? The existing error handling should display an appropriate message.
- What if a file has no extension? Existing behaviour (reject or upload) should be preserved.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Knowledge Base file upload input MUST accept `.md` files in addition to the current accepted types.
- **FR-002**: The accepted file types MUST include: `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.ppt`, `.pptx`, `.md`, `.txt`.
- **FR-003**: Both the file picker (input `accept` attribute) and the drag-and-drop handler MUST enforce the updated accepted types.
- **FR-004**: Files outside the accepted list MUST continue to be rejected as before.
- **FR-005**: The fix MUST apply to both the click-to-browse and drag-and-drop upload paths.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can successfully select and upload `.md` files via the Knowledge Base file picker.
- **SC-002**: Users can successfully upload Excel (`.xls`, `.xlsx`) and PowerPoint (`.ppt`, `.pptx`) files.
- **SC-003**: Files outside the accepted list are still rejected without crashing the UI.
- **SC-004**: No regression in uploading previously supported file types (pdf, doc, docx, txt).

## Assumptions

- The affected component is `src/components/knowledge/KnowledgeDetailView.tsx`.
- The `accept` attribute on the file input and any client-side type filtering in the drop handler both need updating.
- The backend already supports these file types — this is a frontend filter fix only.
