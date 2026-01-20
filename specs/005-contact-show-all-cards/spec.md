# Feature Specification: Contact Page - Show All Cards by Default

**Feature ID**: 005-contact-show-all-cards  
**Status**: In Development  
**Created**: 2026-01-20  
**Last Updated**: 2026-01-20

---

## Overview

Currently, the Contact page displays cards organized by tabs (Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence), with users needing to click tabs to view different card categories. This feature implements a unified view that displays all available cards by default on initial page load, similar to the Company page implementation, providing users with comprehensive contact information at a glance.

---

## Problem Statement

Users must navigate between multiple tabs to see all available contact information. This creates friction in the user experience and requires multiple interactions to get a complete view of a contact's profile. The Company page already implements this pattern successfully with an "all" tab that shows all cards in a single masonry layout.

---

## User Scenarios & Testing

### Scenario 1: Initial Contact View
**Actor**: Sales representative viewing a contact profile  
**Action**: Opens a contact from the contact list  
**Expected Outcome**: All available cards (Personal, Behavioral, Prospecting) are displayed in a single masonry layout without requiring tab navigation

### Scenario 2: Tab Navigation Still Available
**Actor**: Sales representative  
**Action**: Clicks on individual tabs (Personal Intelligence, Behavioral Intelligence, etc.)  
**Expected Outcome**: Tab filtering still works as before, allowing users to focus on specific card categories

### Scenario 3: Loading State
**Actor**: Sales representative  
**Action**: Opens a contact while data is loading  
**Expected Outcome**: Skeleton cards appear for all tabs' content in a unified layout

---

## Functional Requirements

1. **Default View Displays All Cards**
   - On initial contact page load, display all cards from all tabs in a single unified view
   - Use masonry layout (3 columns on desktop, 2 on tablet, 1 on mobile) for consistent presentation
   - Cards should maintain their existing styling and functionality

2. **Tab Navigation Preserved**
   - Tabs remain clickable and functional
   - Clicking a tab filters to show only cards from that tab
   - Default tab on load should be "all" or equivalent unified view

3. **Card Organization**
   - Personal Intelligence cards appear first (Basic Info, Contact Info, Locations, Work, Education, Languages, Icebreakers, LinkedIn Posts)
   - Behavioral Intelligence cards follow (Personality, Communication, What to Say, What Not to Say, Follow-up Actions)
   - Prospecting Intelligence cards appear last (DMs, Emails, Email Personalization, Past Meetings, Events)

4. **Loading State**
   - When data is loading, display skeleton cards for all card types in the unified layout
   - Maintain the same masonry structure during loading

5. **Feature Flag Compatibility**
   - Respect existing card visibility configuration from localStorage
   - Only show cards that are enabled in the card configuration
   - Support the G010 error state that limits display to Personal Intelligence tab

---

## Success Criteria

1. **User Experience**
   - Users see all available contact information without clicking tabs on initial load
   - Time to view complete contact profile is reduced by 50% (no tab switching required)
   - Masonry layout properly distributes cards across columns

2. **Functionality**
   - All existing card features work identically in the unified view
   - Tab filtering continues to work as before
   - Loading states display correctly for all card types

3. **Consistency**
   - Implementation matches Company page "all" tab pattern
   - Card rendering logic remains unchanged
   - No regression in existing tab-based filtering

4. **Performance**
   - Page load time does not increase by more than 10%
   - All cards render within 3 seconds on standard connection

---

## Key Entities

- **Contact**: Individual person with associated data
- **Card**: UI component displaying specific contact information category
- **Tab**: Grouping mechanism for card categories (Personal, Behavioral, Prospecting)
- **Masonry Layout**: Multi-column responsive grid layout

---

## Dependencies & Assumptions

### Dependencies
- Existing card components (ContactBasicInfoCard, ContactInfoCard, etc.)
- Masonry layout library (react-masonry-css)
- Card configuration from localStorage
- Skeleton card components for loading states

### Assumptions
- All card data loading logic remains unchanged
- Card visibility configuration is properly maintained
- Users prefer seeing all information by default over tab-based filtering
- Masonry layout provides better UX than tabbed interface for comprehensive view

---

## Out of Scope

- Modifying individual card components
- Changing card data loading mechanisms
- Altering card styling or appearance
- Modifying tab structure or names
- Changing card configuration storage mechanism

---

## Acceptance Criteria

- [ ] All cards display in unified masonry layout on initial contact page load
- [ ] Tab navigation still filters cards correctly
- [ ] Loading state shows skeleton cards for all card types
- [ ] No regression in existing card functionality
- [ ] Implementation follows Company page "all" tab pattern
- [ ] Performance metrics remain within acceptable range
- [ ] Feature works with all card visibility configurations
- [ ] G010 error state still limits display to Personal Intelligence

