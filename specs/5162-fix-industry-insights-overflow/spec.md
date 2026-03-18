# Feature Specification: Fix Industry Insights Text Overflow on Resize

**Feature Branch**: `001-fix-orgchart-hang` (no new branch)
**Spec Dir**: `5162-fix-industry-insights-overflow`
**Created**: 2026-03-18
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Industry Insights Card Stays Within Bounds at All Screen Sizes (Priority: P1)

A user views a Company page that has the Industry Insights card. When the browser window is resized to a narrower width, all text inside the card — especially the Citations section which contains very long URLs — wraps or truncates within the card boundary. No text protrudes outside the card or causes a horizontal scrollbar on the page.

**Why this priority**: The overflow makes the page layout break at smaller widths (e.g., side-panel view, laptop screens). It affects all Company pages with market analysis data.

**Independent Test**: Open a Company page with Industry Insights data. Resize the browser window to ~600px wide. Verify no text extends beyond the card edge and no horizontal page scrollbar appears.

**Acceptance Scenarios**:

1. **Given** the Industry Insights card contains Citations with long URLs, **When** the browser is resized to a narrow width, **Then** the URLs wrap within the card boundary and no horizontal overflow occurs.
2. **Given** any text field (Target Market, Industry Reports, Market Challenges, etc.) contains a very long unbroken word or URL, **When** displayed at any screen width, **Then** it wraps or breaks within its container.
3. **Given** the Industry Insights card is displayed at full desktop width, **When** rendered normally, **Then** text layout is unchanged — no visual regression.

---

### Edge Cases

- Citations list with URLs longer than the card width: must break/wrap, not overflow.
- Very long single words in narrative text fields: must wrap, not overflow.
- Dialog ("Show All" modal): same overflow protection applies inside the modal.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: All text paragraphs in the Industry Insights card MUST use word-break wrapping so no text overflows the card horizontally.
- **FR-002**: The Citations section MUST apply aggressive word/URL breaking since citation URLs can be very long.
- **FR-003**: The card container MUST clip or hide any overflow so it never causes horizontal page scroll.
- **FR-004**: The fix MUST apply in both the inline card view and the "Show All" dialog.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At any browser width ≥ 320px, no text in the Industry Insights card extends outside the card boundary.
- **SC-002**: No horizontal scrollbar appears on the page due to the Industry Insights card content.
- **SC-003**: Zero visual regression at standard desktop widths (1280px+).
