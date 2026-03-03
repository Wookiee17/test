# Feature Specification: Source File Locator Options

**Feature Branch**: `1881-source-file-link`  
**Created**: 2026-02-12  
**Status**: Draft  
**Input**: User description: "just like in ask vivi for source we have option to view the file can we give one option to show it in my files and content manager file also dont make any chnages in ask vivi"

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Locate Source in My Files (Priority: P1)

Sales reps who review Ask Vivi answers need to jump into the My Files workspace to manage the same document (rename, delete, confirm metadata) without manually searching for it.

**Why this priority**: My Files is the only place individual users can curate their uploads; reducing friction accelerates follow-up actions taken on source material referenced by Vivi.

**Independent Test**: Trigger a "Show in My Files" action from a known file reference and verify the My Files page opens with that file highlighted, preview-ready, and actionable without touching other areas of the app.

**Acceptance Scenarios**:

1. **Given** a Vivi response listing a source the current user uploaded, **When** they choose "Show in My Files", **Then** the My Files page opens in a new panel/tab with that file scrolled into view and highlighted.
2. **Given** a file whose metadata is available but preview is disabled (unsupported format), **When** the user opens it via "Show in My Files", **Then** the row is still highlighted and actions (download/delete) remain usable while the preview button is disabled with tooltip messaging.

---

### User Story 2 - Surface Files for Content Managers (Priority: P2)

Content managers overseeing company-wide libraries need an easy way to open the referenced document inside the Content Manager mode, so they can check permissions, status, or retry processing.

**Why this priority**: Content administrators support multiple sellers; quick access to a highlighted file shortens review cycles and avoids mismanaging similarly named assets.

**Independent Test**: From any context that stores a company-level `file_id`, launch "Show in Content Manager" and verify the Content Manager page loads with the file pre-filtered, highlighted, and ready for admin actions.

**Acceptance Scenarios**:

1. **Given** an admin viewing a file sourced from Content Manager, **When** they pick "Show in Content Manager", **Then** the page opens in admin mode with matching filters (status/search) applied and the file row selected.
2. **Given** the admin lacks access to Content Manager, **When** they attempt to open the link, **Then** they see an authorization error banner explaining access requirements without loading sensitive data.

---

### User Story 3 - Inline Preview from Files Workspace (Priority: P3)

Once routed to My Files or Content Manager, users want the same in-app preview experience they enjoy inside Ask Vivi, so they can confirm the document without downloading it.

**Why this priority**: Reusing the familiar preview experience keeps behavior consistent and reduces the need for separate viewers.

**Independent Test**: From a file row in either workspace, click "Preview" and confirm the modal/side panel opens with document rendering, navigation controls, and download fallback identical to Vivi, all without leaving the page.

**Acceptance Scenarios**:

1. **Given** a supported document type (PDF, DOCX, PPTX), **When** the user selects "Preview" from the Files workspace, **Then** the preview opens in-place with the same zoom/fullscreen controls as Vivi.
2. **Given** an unsupported file type, **When** the user clicks "Preview", **Then** the system shows an informative message and primary action to download the file instead of a blank viewer.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

- File referenced in Vivi has been deleted or archived before the user clicks "Show in Files" → display a toast explaining the file is unavailable and route to the Files workspace without auto-selection.
- File belongs to another company/user and the requester lacks permission → block navigation with descriptive error and provide CTA to request access.
- Deep link contains stale filters (e.g., status no longer valid) → page should load with safest defaults while still highlighting the file if it exists.
- User opens multiple deep links quickly → ensure only the latest target is highlighted and previous pending scroll operations are cancelled.
- Offline or API failure when fetching file metadata → show fallback message with retry button without breaking the rest of the Files page.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: Provide a reusable "Show in Files" navigation utility that accepts `file_id` plus context (my-files vs content-manager) and constructs a deep link with encoded filters/highlight instructions.
- **FR-002**: FilesPageView MUST recognize incoming deep-link parameters, automatically fetch the specified file, scroll it into view, and apply a temporary highlight state lasting at least 5 seconds.
- **FR-003**: When the target file is absent or inaccessible, FilesPageView MUST display a non-blocking error banner and revert to default listing without crashing.
- **FR-004**: Both My Files and Content Manager rows MUST include a "Preview" control that reuses the Ask Vivi preview component/styles without modifying Ask Vivi itself (shared component extraction only).
- **FR-005**: Preview modal MUST support fullscreen toggle, download shortcut, and page navigation for multi-page documents, mirroring Vivi's behavior.
- **FR-006**: Content Manager mode MUST respect admin-only actions (retry processing, delete) even when launched via deep link, ensuring non-admins cannot access restricted controls.
- **FR-007**: Analytics events (e.g., `files.show_in_files`, `files.preview_opened`) MUST log source context (my-files/content-manager, launching surface) for future optimization.

### Key Entities *(include if feature involves data)*

- **FileReference**: Represents a stored document with attributes `id`, `original_filename`, `owner_type` (user/company), `status`, `download_url`, and `preview_supported` flag used by both Vivi and Files workspaces.
- **DeepLinkContext**: Lightweight object containing `file_id`, `mode` (my-files/content-manager), optional `search` and `status` filters, and `source` (e.g., `ask_vivi`) used to build URLs and analytics payloads.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: 90% of usability test participants can open the correct My Files entry from a Vivi source in under 5 seconds.
- **SC-002**: Content managers can open and highlight the correct file via deep link with 0 authorization errors for permitted users across 20 consecutive trials.
- **SC-003**: Preview modal load success rate remains ≥98% for supported formats, matching Ask Vivi parity.
- **SC-004**: Support tickets tagged "cannot find Vivi source in files" drop by 50% within one month of release.
