# Feature Specification: Inline Text Translation (TranslateIcon)

**Feature Branch**: `001-log-activity-dialog` (shared branch)
**Created**: 2026-04-18
**Status**: Draft
**Input**: User description: "TranslateIcon component — reusable inline translation toggle for non-English text content"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Translate Non-English Text Inline (Priority: P1)

A sales rep is reviewing a contact's timeline and sees a note or activity entry written in French. A small translate icon appears next to the text. They click it, and the text is replaced with an English translation in place. They click again and the original French text is restored.

**Why this priority**: Core feature — without this, international teams cannot quickly understand non-English content in their CRM workflow.

**Independent Test**: Display a text block containing non-English text. Verify the translate icon appears. Click it and verify the text changes to English. Click again and verify the original text is restored.

**Acceptance Scenarios**:

1. **Given** a text block contains non-English content (e.g., French, Spanish, German), **When** it renders, **Then** a small translate icon appears adjacent to the text.
2. **Given** the translate icon is visible, **When** the user clicks it, **Then** the original text is replaced with an English translation and the icon changes to indicate "translated" state.
3. **Given** the text is currently showing the English translation, **When** the user clicks the icon again, **Then** the original non-English text is restored and the icon returns to its default state.
4. **Given** the translation request is in progress, **When** the user waits, **Then** a loading indicator is shown on the icon until the translation completes.

---

### User Story 2 - Hide Icon for English Content (Priority: P1)

A sales rep views a timeline entry written in English. No translate icon appears because the content is already in the user's language. The experience is clean and uncluttered for English content.

**Why this priority**: Equally important to P1 — showing a translate icon on English text creates noise and confusion. Correct detection is essential for usability.

**Independent Test**: Render a text block with English content. Verify no translate icon appears anywhere near it.

**Acceptance Scenarios**:

1. **Given** a text block contains English content, **When** it renders, **Then** no translate icon is displayed.
2. **Given** a text block contains content too short to detect language reliably (e.g., a single word), **When** it renders, **Then** no translate icon is displayed (fail-safe: assume English if uncertain).
3. **Given** a text block is empty or contains only whitespace, **When** it renders, **Then** no translate icon is displayed.

---

### User Story 3 - Handle Translation Errors Gracefully (Priority: P2)

A sales rep clicks the translate icon but the translation service is unavailable or returns an error. The original text remains visible, and the user sees a brief error message indicating translation failed. The icon returns to its default state so they can retry.

**Why this priority**: Error resilience prevents user frustration. Without graceful handling, a failed translation could leave the UI in a broken state.

**Independent Test**: Simulate a translation service failure. Click the translate icon. Verify the original text stays visible and a non-intrusive error notification appears.

**Acceptance Scenarios**:

1. **Given** the translation service is unavailable, **When** the user clicks the translate icon, **Then** the original text remains unchanged and a toast notification says "Translation failed — please try again."
2. **Given** a translation request times out, **When** 10 seconds pass without a response, **Then** the loading state is cleared, original text remains, and the user is notified.
3. **Given** a translation previously failed, **When** the user clicks the icon again, **Then** a new translation attempt is made (retry behavior).

---

### Edge Cases

- What happens when text contains a mix of English and non-English? Detect the dominant language; if predominantly English, show no icon.
- What happens with very short text (under 10 characters)? Skip language detection and show no icon — detection is unreliable on short strings.
- What happens with special characters, emojis, or markup in the text? Pass raw text for detection and translation; preserve any formatting/markup in the display.
- What happens if the same text is rendered in multiple places on the page? Each instance manages its own translation state independently.
- What happens with right-to-left languages (Arabic, Hebrew)? The translate icon still appears and functions; text direction handling is outside this feature's scope.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST detect the language of each text block and determine if it is non-English.
- **FR-002**: System MUST display a translate icon adjacent to any text block detected as non-English.
- **FR-003**: System MUST NOT display a translate icon for text that is English, undetermined, empty, or too short for reliable detection.
- **FR-004**: When the user clicks the translate icon, the system MUST replace the displayed text with an English translation.
- **FR-005**: When the user clicks the translate icon on already-translated text, the system MUST restore the original non-English text.
- **FR-006**: The system MUST show a loading indicator on the icon while a translation request is in progress.
- **FR-007**: The system MUST disable the icon during a translation request to prevent duplicate calls.
- **FR-008**: If a translation request fails or times out, the system MUST keep the original text visible and show an error notification.
- **FR-009**: Each text block MUST manage its own translation state independently (one translation does not affect others on the page).
- **FR-010**: The translate icon MUST include a tooltip showing the detected language name (e.g., "Translate from French").
- **FR-011**: The system MUST cache completed translations so clicking the icon a second time does not trigger another request — it simply toggles between cached translated text and original text.

### Key Entities

- **Text Block**: Any user-visible text content that may contain non-English content. Attributes: original text, detected language code, detected language name, translated text (if available), translation state (idle, loading, translated, error).
- **Translation Result**: The output from the translation service. Attributes: source text, source language, translated text (English), timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Non-English text blocks display a translate icon within 500ms of rendering (language detection is fast enough to not delay the UI).
- **SC-002**: 100% of English text blocks show no translate icon (zero false positives on English content).
- **SC-003**: Users can translate and restore text with exactly 1 click each (toggle behavior, no extra steps).
- **SC-004**: Translation results appear within 5 seconds of clicking the icon under normal network conditions.
- **SC-005**: Failed translations never displace or corrupt the original text — original text is always recoverable.
- **SC-006**: Clicking the toggle after a successful translation shows the cached result instantly (no second network request).

## Assumptions

- The application has or will have a backend translation endpoint that accepts text and source language and returns English text. The specific translation provider (Google, DeepL, LibreTranslate) is a backend concern.
- Language detection is performed client-side using an offline library to avoid network latency for detection.
- The translate icon uses a recognizable "translate" or "language" icon from the existing icon library (Lucide React).
- Text blocks shorter than 10 characters are assumed to be English or too ambiguous to detect reliably.
- The feature targets the same user roles who can already view the content — no additional permissions are required.
- Translation caching is per-session (in-memory); translated text is not persisted across page reloads.
