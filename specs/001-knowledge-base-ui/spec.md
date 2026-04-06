# Feature Specification: Knowledge Base UI Improvements

**Feature Branch**: `001-knowledge-base-ui`
**Created**: 2026-04-03
**Status**: Draft
**Input**: Knowledge Base UI improvements: collapsible answer textarea toggled by pencil icon, Perplexity-style source citations showing only filename with colored dot instead of full URL, hover popover preview showing file content (fetched text for .md files) or iframe for web URLs, answer text moved above source citation in each AI answer card.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Collapsible Answer Input (Priority: P1)

A user reviewing AI-generated answers for knowledge base questions wants a cleaner interface. Instead of seeing an empty text box under every question, they only see it when they actively want to add or edit their own answer — triggered by clicking a pencil icon.

**Why this priority**: Reduces visual clutter for the most common read-only use case. Users typically review AI answers first before deciding to write their own.

**Independent Test**: Navigate to any knowledge base group. Verify that no textarea is visible by default for unanswered questions. Click the pencil icon on a question and verify the textarea appears, focused and ready for input. For questions with existing manual answers, verify the textarea is pre-expanded.

**Acceptance Scenarios**:

1. **Given** a knowledge base question with no manual answer, **When** the page loads, **Then** no textarea input field is visible for that question.
2. **Given** a knowledge base question with no manual answer, **When** the user clicks the pencil icon, **Then** the textarea appears below the AI source cards, focused and ready for input.
3. **Given** a knowledge base question with an existing manual answer, **When** the page loads, **Then** the textarea is pre-expanded showing the saved answer.
4. **Given** an expanded textarea, **When** the user clicks the pencil icon again, **Then** the textarea collapses and hides.

---

### User Story 2 - Perplexity-Style Source Citations (Priority: P1)

A user reading AI-generated answers sees the source of each answer displayed as a short, readable filename (e.g. `saleslife_deep_dive.md` or `Saleslife.ai - Company Deep Dive - Claude.pdf`) rather than a full encoded S3 URL. The display is compact with a colored indicator dot.

**Why this priority**: Full S3 URLs are unreadable and take up significant space. Showing just the filename immediately communicates the source document at a glance.

**Independent Test**: Load the knowledge base page with AI answers that have S3-signed URL sources. Verify the source label shows only a decoded, human-readable filename — not the full URL path or query parameters.

**Acceptance Scenarios**:

1. **Given** an AI answer with an S3 signed URL as its source, **When** the card renders, **Then** only the decoded filename (e.g. `saleslife_deep_dive.md`) is shown — not the full URL.
2. **Given** a source filename with a UUID prefix (e.g. `cd3f4282-...-Report.pdf`), **When** the card renders, **Then** the UUID prefix is stripped and only `Report.pdf` is shown.
3. **Given** a source that is a plain web URL (e.g. `https://saleslife.ai/`), **When** the card renders, **Then** the display shows the hostname (e.g. `saleslife.ai`).
4. **Given** any source chip, **When** rendered, **Then** a small colored dot appears to the left of the filename as a visual indicator.

---

### User Story 3 - Source Hover Preview (Priority: P2)

A user wants to quickly inspect the content of a source document without leaving the page. Hovering over a source chip opens a small popover showing either a rendered preview of the file content (for text/markdown files) or an inline iframe (for web URLs).

**Why this priority**: Enables quick source verification without navigating away. Valuable for power users who want to understand where AI answers come from.

**Independent Test**: Hover over a `.md` source chip — verify a popover appears with readable text content from the file. Hover over a web URL source chip — verify a popover appears with an embedded iframe of the page. Verify the popover stays open when moving the mouse into it, and "Open ↗" link is clickable.

**Acceptance Scenarios**:

1. **Given** a source chip for a `.md` or text file, **When** the user hovers over it, **Then** a popover appears showing up to 800 characters of the file's text content in a scrollable area.
2. **Given** a source chip for a web URL (no file extension), **When** the user hovers over it, **Then** a popover appears with an embedded iframe showing the live webpage.
3. **Given** an open source popover, **When** the user moves the mouse from the chip into the popover, **Then** the popover remains open (no flicker or close).
4. **Given** an open source popover, **When** the user clicks "Open ↗", **Then** the full source URL opens in a new browser tab.
5. **Given** a source chip for a file that fails to load, **When** the hover popover opens, **Then** a "Unable to load preview" message is shown.
6. **Given** a previously hovered source, **When** hovered again, **Then** the cached preview is shown instantly without re-fetching.

---

### User Story 4 - Answer-First Card Layout (Priority: P1)

A user reading AI answer cards sees the answer text at the top of each card, with the source citation and action buttons at the bottom — matching the natural reading order of "what is the answer, then where did it come from."

**Why this priority**: The answer is the primary content; the source is metadata. This ordering matches how users naturally consume information.

**Independent Test**: Load a knowledge base group with AI answers. Verify that within each source card, the answer text appears above the source chip row.

**Acceptance Scenarios**:

1. **Given** an AI answer card, **When** rendered, **Then** the answer text appears at the top of the card.
2. **Given** an AI answer card, **When** rendered, **Then** the source chip, copy button, and sparkles icon appear at the bottom of the card.

---

### Edge Cases

- What happens when the source URL is malformed or not a valid URL? → Show the raw string as-is.
- What happens when a file fetch times out or returns a non-200 status? → Show "Unable to load preview."
- What happens when a source is a PDF or binary file? → Treat as a file (non-web-URL), show file extension badge in the popover rather than raw binary content.
- What if a question has both a manual answer and AI answers? → Both are shown; AI cards appear first, manual textarea below (when expanded).
- What if the same source appears across multiple questions? → Each instance fetches and caches its own preview independently by answer ID.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: For each knowledge base question, the manual answer textarea MUST be hidden by default when no answer exists.
- **FR-002**: A pencil icon button MUST be displayed inline with each question title, acting as a toggle for the answer textarea.
- **FR-003**: The pencil icon MUST appear highlighted (accent color) when the textarea is expanded, and muted when collapsed.
- **FR-004**: Questions that already have a saved manual answer MUST auto-expand the textarea on page load.
- **FR-005**: When the textarea is revealed by clicking the pencil icon, it MUST receive focus automatically.
- **FR-006**: The textarea MUST appear below any AI-generated answer cards for that question.
- **FR-007**: Each AI answer card MUST display the answer text above the source citation row.
- **FR-008**: Source citations MUST display only the decoded human-readable filename, not the full URL or query parameters.
- **FR-009**: UUID prefixes in filenames MUST be stripped from the displayed source label.
- **FR-010**: Each source citation MUST include a small colored indicator dot to the left of the filename.
- **FR-011**: Hovering over a source chip MUST open a popover preview without the popover closing when the mouse moves from chip into popover.
- **FR-012**: For text/markdown file sources, the popover MUST fetch and display up to 800 characters of the file's raw text content.
- **FR-013**: For web URL sources (no recognizable file extension), the popover MUST embed the URL in an iframe.
- **FR-014**: The popover MUST include an "Open ↗" link that opens the full source URL in a new tab.
- **FR-015**: Fetched file previews MUST be cached per answer ID so re-hovering does not trigger a new network request.
- **FR-016**: The full source URL MUST be accessible as a tooltip on the source chip for accessibility.

### Key Entities

- **AI Answer Card**: A read-only card showing one AI-generated answer and its source. Contains answer text (top), source chip (bottom-left), copy button and sparkles icon (bottom-right).
- **Source Chip**: A compact inline element showing a colored dot and a human-readable filename extracted from the raw source URL.
- **Source Popover**: A hover-triggered overlay anchored to the source chip, showing either file text content or an iframe webpage preview, plus an "Open ↗" link.
- **Manual Answer Textarea**: A user-editable text area that auto-saves on change (debounced) and on blur. Hidden by default, revealed via pencil icon toggle.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For questions with no manual answer, the answer textarea is not visible until the pencil icon is clicked — verified on page load across all question groups.
- **SC-002**: Source citations display only the human-readable filename (≤ 60 characters) — no raw query strings, bucket paths, or encoded characters visible to the user.
- **SC-003**: Source popovers remain stable when the mouse transitions from the chip to the popover — no unintended close events occur during normal hover navigation.
- **SC-004**: File previews load and display within 2 seconds of hover for files up to 1MB on a standard connection.
- **SC-005**: Previously hovered sources show their cached preview instantly (< 50ms) on re-hover, with no additional network requests.
- **SC-006**: 100% of AI answer cards show the answer text before the source citation, in all question groups and for all group types.

---

## Assumptions

- Source URLs are either S3 pre-signed URLs (for uploaded files) or plain HTTPS web URLs — no authentication is required to fetch file content from S3 signed URLs.
- The `.md` file extension in the S3 URL path reliably identifies markdown/text files; other file extensions (`.pdf`, `.doc`, `.xls`) are treated as non-previewable binary files.
- The current debounce (1000ms) and blur-save behavior for the manual answer textarea remains unchanged — only the visibility toggle is new.
- File preview content is truncated to 800 characters for performance; users needing full content use the "Open ↗" link.
- Web URL iframes may be blocked by X-Frame-Options headers on some sites — this is an acceptable limitation; the "Open ↗" link provides a fallback.
