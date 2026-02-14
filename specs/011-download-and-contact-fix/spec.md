# Feature Specification: Download Progress & Contact Fixes

**Feature Branch**: `011-download-and-contact-fix`
**Created**: 2026-02-04
**Status**: Draft
**Input**: Implement Google-style download progress and fix Contact page navigation issues.

## User Scenarios & Testing

### User Story 1 - Download Progress Indicator (Priority: P1)
Users downloading files in "My Files" or "Content Manager" need visible feedback on download progress.
**Acceptance Scenarios**:
1. **Given** a user clicks a file download icon, **Then** a progress indicator (toast or bottom bar) appears showing percentage.
2. **Given** the download completes, **Then** the indicator shows success and disappears after a timeout.

### User Story 2 - Contact Page Navigation (Priority: P1)
Users clicking on "Work Experience" (opening Company tab) expect consistent navigation. Clicking a contact within that view must open the contact correctly.
**Acceptance Scenarios**:
1. **Given** a user is on a Contact page, **When** they click a "Work Experience" entry, **Then** the Company tab opens.
2. **Given** the Company tab is open, **When** they click a Contact in the company's contact list, **Then** the Contact tab opens (fixing the "neither onContactClick nor onContactClick2" error).

## Requirements

### Functional Requirements
- **FR-001**: Implement a visual download progress indicator in `FilesPageView`.
- **FR-002**: Ensure `onContactClick` handlers are correctly passed down to child components in the Company view context.

### Success Criteria
- **SC-001**: Downloads show real-time progress.
- **SC-002**: No console errors when clicking contacts in Company view.
