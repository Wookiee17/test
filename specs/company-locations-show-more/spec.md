---
description: Company Locations Card Show More
---

# Company Locations Card Show More

## Overview
Account teams reviewing a company need to see all known office locations without being overwhelmed. The locations card must show a concise default list (e.g., first 3 entries) with a "Show more" affordance whenever additional addresses exist, expanding in-place when clicked and collapsing back when desired.

## User Stories

### User Story 1 - Browse company locations efficiently (Priority: P2)

**As an** account team member  
**I want to** see a limited number of office locations by default with an option to view more  
**So that** I can quickly scan key locations without being overwhelmed, while still having access to the complete list when needed.

#### Acceptance Criteria
1. **Default View**: Company locations card displays only the first 3 office locations by default
2. **Show More Button**: When more than 3 locations exist, a "Show more (N)" button appears below the list
3. **Expand Behavior**: Clicking "Show more" expands the list to show all locations inline
4. **Collapse Behavior**: When expanded, button changes to "Show less" and collapses back to 3 items when clicked
5. **Keyboard Accessibility**: Toggle button supports Enter and Space key activation
6. **ARIA Attributes**: Button includes proper aria-expanded and aria-controls attributes
7. **Visual Consistency**: Button styling matches existing design system (teams-accent color, hover states)
8. **Analytics**: Toggle events are tracked with page, element, action, and interaction details

#### Success Metrics
- Users can efficiently scan initial locations without scrolling
- Toggle interaction rate indicates users find the feature useful
- No performance impact on page load
- Accessibility compliance with keyboard navigation

## Technical Requirements

### Component: AllLocationsCard
- Add state management for expand/collapse (`useState`)
- Implement `useMemo` for optimized location list calculation
- Add keyboard event handlers for accessibility
- Include telemetry tracking for toggle interactions
- Maintain existing CardActions functionality

### Environment Detection
- Respect `VITE_APP_ENV` environment variable
- Properly identify staging/development vs production
- Prevent version check toast in non-production environments

## Edge Cases
- Exactly 3 locations: No toggle button shown
- No locations: Component renders null
- Single location: Display without toggle
- Network errors: Graceful fallback without breaking UI

## Dependencies
- React hooks: useState, useMemo, useCallback, useId
- Lucide icons: ChevronDown, ChevronUp
- Tracking utility: trackEvent
- Types: LocationItem interface

## Out of Scope
- Modifying the LocationsCard component (already implemented)
- Changing the underlying data structure
- Adding pagination or infinite scroll
- Modifying the headquarters display logic
