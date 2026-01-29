# Feature Specification: Meeting List Past & Upcoming Accordions
 
 **Feature Branch**: `001-in-the-meeting-page-use-new-pasteventlist-field-from-cd2b5156-response-to-show-past-meetings-under-upcoming-meetings-add-accordions-for-upcoming-and-past-meetings-both-open-by-default`  
 **Created**: 2026-01-24  
 **Status**: Draft  
 **Input**: User description: "In the meeting page, we are calling /CD2B5156 api where we are getting one new field in the api as pastEventList. which we will show in the meeting list under the past meeting heading. as of now we are showing the upcoming meetings. we need to show past meetings under the upcoming meetings. we need to show the accordians for upcoming meetings and past meetings. By default both the accordians will be in open stage."
 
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

 ### User Story 1 - View upcoming and past meetings grouped (Priority: P1)
 
 As a user viewing the meeting list page, I want to see meetings grouped into "Upcoming" and "Past" sections so I can quickly distinguish what is scheduled vs what already happened.
 
 **Why this priority**: This is the core value of the change—making new API data visible and improving scanning on the meetings page.
 
 **Independent Test**: Can be fully tested by loading the meeting list page with both upcoming and past meetings available and verifying that both groups render correctly.
 
 **Acceptance Scenarios**:
 
 1. **Given** the API response includes an upcoming meetings list and a `pastEventList`, **When** the meeting list page loads, **Then** the user sees an "Upcoming meetings" group followed by a "Past meetings" group.
 2. **Given** the API response includes multiple items in `pastEventList`, **When** the page loads, **Then** the past meetings are shown only under the "Past meetings" group.
 
 ---
 
 ### User Story 2 - Expand/collapse upcoming and past sections (Priority: P2)
 
 As a user, I want to expand or collapse the upcoming and past meeting groups so I can reduce scrolling and focus on the section I need.
 
 **Why this priority**: Improves usability when there are many meetings, while keeping the default experience visible.
 
 **Independent Test**: Can be tested by toggling each accordion and verifying the list visibility updates without affecting the other section.
 
 **Acceptance Scenarios**:
 
 1. **Given** the meeting list page is loaded, **When** the user collapses the "Past meetings" accordion, **Then** past meeting rows are hidden and upcoming meeting rows remain visible.
 2. **Given** the meeting list page is loaded, **When** the user expands a collapsed accordion, **Then** the meeting rows for that section become visible.
 
 ---
 
 ### User Story 3 - Default accordion state is open (Priority: P3)
 
 As a user, I want both meeting groups to be expanded by default so I can see all meetings immediately without extra clicks.
 
 **Why this priority**: Reduces friction for the primary view while still enabling optional collapsing.
 
 **Independent Test**: Can be tested by loading the meeting list page and verifying both accordions start expanded.
 
 **Acceptance Scenarios**:
 
 1. **Given** the meeting list page loads, **When** the user first sees the page, **Then** both "Upcoming meetings" and "Past meetings" accordions are expanded.
 
 ---

 ### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

 - If `pastEventList` is missing, null, or an empty list, the "Past meetings" accordion still renders but shows an empty-state message.
 - If the upcoming meetings list is empty, the "Upcoming meetings" accordion still renders but shows an empty-state message.
 - If both lists are empty, both accordions render and show their respective empty states.
 - If the API returns an error, the page shows the existing error state (no partial or misleading list is shown).
 - If a meeting item is missing optional display fields (e.g., title/description), the row remains renderable with safe fallbacks (no UI crash).
 
 ## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

 ### Functional Requirements
 
 - **FR-001**: The meeting list page MUST display two meeting groups: "Upcoming meetings" and "Past meetings".
 - **FR-002**: The meeting list page MUST populate "Past meetings" using the `pastEventList` field returned by the meetings API.
 - **FR-003**: The meeting list page MUST continue to show the currently supported upcoming meetings list under "Upcoming meetings".
 - **FR-004**: Both meeting groups MUST be rendered as accordions that can be expanded and collapsed independently.
 - **FR-005**: On initial page load, both accordions MUST be expanded by default.
 - **FR-006**: If either meeting list is empty (or missing), the corresponding accordion MUST show an empty state instead of failing or hiding the section.
 - **FR-007**: The meeting list page MUST preserve existing navigation behavior when a meeting row is clicked (no change in expected click outcome).
 
 ### Key Entities *(include if feature involves data)*
 
 - **Meeting**: A single meeting/event displayed in a list, with at minimum an identifier and date/time, plus display fields like title and participants (as available).
 - **Meeting List Response**: A response that contains separate collections for upcoming meetings and past meetings (`pastEventList`).
 
 ## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

 ### Measurable Outcomes
 
 - **SC-001**: When the API provides at least one past meeting, users can see it under "Past meetings" within 2 seconds of page load (in a typical network scenario).
 - **SC-002**: Both accordions are expanded by default on first render in 100% of test runs.
 - **SC-003**: Users can collapse/expand either accordion and the other section remains unaffected in 100% of test runs.
 - **SC-004**: The meeting list page does not introduce new client-side crashes when `pastEventList` is missing or empty.
