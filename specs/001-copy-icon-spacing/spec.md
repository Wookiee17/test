# Feature Specification: Fix Ask Vivi Copy Icon Spacing

**Feature Branch**: `001-copy-icon-spacing`  
**Created**: February 6, 2026  
**Status**: Draft  
**Input**: User description: "Fix copy icon spacing issue in Ask Vivi page - copy button showing after gap instead of being properly aligned"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fix Copy Icon Alignment (Priority: P1)

User views chat messages in the Ask Vivi interface and sees the copy icon properly aligned next to the timestamp without unwanted gaps.

**Why this priority**: This is a UI/UX bug that affects the visual consistency and professionalism of the chat interface. Proper alignment is fundamental to user experience.

**Independent Test**: Can be fully tested by viewing any chat message in the Ask Vivi interface and verifying the copy icon positioning is correct.

**Acceptance Scenarios**:

1. **Given** a user is viewing the Ask Vivi chat interface, **When** they look at any message with a timestamp, **Then** the copy icon should be positioned immediately next to the timestamp without any visible gap
2. **Given** a user hovers over a message, **When** the copy icon becomes visible, **Then** it should appear smoothly in the correct position without shifting other elements
3. **Given** different screen sizes, **When** viewing messages, **Then** the copy icon alignment should remain consistent across responsive layouts

---

### Edge Cases

- What happens when messages have very long timestamps?
- How does the alignment work on mobile vs desktop viewports?
- What happens with different text sizes or zoom levels?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The copy icon MUST be positioned immediately adjacent to the timestamp without gaps
- **FR-002**: The copy icon MUST maintain proper alignment across all responsive breakpoints  
- **FR-003**: The copy icon hover animation MUST NOT cause layout shifts
- **FR-004**: The spacing MUST be consistent between user and AI messages
- **FR-005**: The fix MUST NOT affect the copy functionality itself

### Key Entities *(include if feature involves data)*

- **Chat Message**: Container for message content, timestamp, and copy button
- **Copy Button**: Interactive element for copying message text
- **Timestamp**: Display element showing message time

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Copy icon positioning is consistent across all message types
- **SC-002**: No visual gaps between timestamp and copy icon are visible
- **SC-003**: Layout remains stable during hover interactions
- **SC-004**: Fix works across all supported viewport sizes (mobile, tablet, desktop)
