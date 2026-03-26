# Feature Specification: Fix Viewport Meta Tag — Remove Zoom Restrictions

**Feature Branch**: `001-fix-viewport-meta`
**Created**: 2026-03-26
**Status**: Draft
**Input**: Bug fix: Remove `maximum-scale=1.0` and `user-scalable=no` from the viewport meta tag in index.html to allow users to pinch-zoom on mobile and comply with accessibility standards.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mobile Users Can Pinch-Zoom (Priority: P1)

A user accesses the app on a mobile or tablet device and wants to zoom into small text or a dense table. Currently, the `user-scalable=no` and `maximum-scale=1.0` directives in the viewport meta tag prevent the browser from allowing pinch-zoom, which is a hard accessibility violation (WCAG 2.1 criterion 1.4.4). After the fix, the browser's native zoom behaviour is restored.

**Why this priority**: This is both an accessibility compliance issue (WCAG 2.1 AA requires allowing user zoom) and a usability issue for mobile users. Blocking zoom is considered a UX anti-pattern.

**Independent Test**: Open the app on a mobile browser (or emulator). Attempt to pinch-zoom. The page should zoom in/out normally.

**Acceptance Scenarios**:

1. **Given** the app is open on a mobile browser, **When** the user performs a pinch-zoom gesture, **Then** the page zooms in and out as expected.
2. **Given** the viewport meta tag is inspected, **When** checking the tag content, **Then** `maximum-scale` and `user-scalable=no` are absent.
3. **Given** the page loads on desktop, **When** checking rendering, **Then** there is no visual regression — the layout renders normally at 100% zoom.

---

### Edge Cases

- Does removing the restriction cause layout issues on very small screens? The layout should already be responsive via CSS and should not rely on zoom being disabled.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The viewport meta tag MUST NOT include `maximum-scale=1.0`.
- **FR-002**: The viewport meta tag MUST NOT include `user-scalable=no`.
- **FR-003**: The remaining viewport directives (`width=device-width`, `initial-scale=1.0`, `shrink-to-fit=no`) MUST be preserved.
- **FR-004**: The change MUST be a one-line edit to `index.html` only — no other files need modification.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pinch-zoom works on mobile browsers after the change.
- **SC-002**: Accessibility audit tools no longer flag the viewport meta tag as blocking user zoom.
- **SC-003**: No visible layout regression on desktop or mobile at default zoom level.

## Assumptions

- The fix is a single-line change to the `<meta name="viewport">` tag in `index.html`.
- No CSS or JS currently depends on zoom being disabled.
- `shrink-to-fit=no` can be retained as it is harmless.
