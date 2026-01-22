# Implementation Tasks: Contact Page - Show All Cards by Default

**Feature**: 005-contact-show-all-cards  
**Status**: Ready for Implementation  
**Created**: 2026-01-20

---

## Task Breakdown

### Task 1: Add "all" to TabCategory Type
**Priority**: High  
**Depends On**: None  
**Effort**: 5 minutes

**Description**: Update the TabCategory type definition to include "all" as a valid tab option.

**Acceptance Criteria**:
- [ ] TabCategory type includes "all" literal
- [ ] No TypeScript errors
- [ ] Type is properly exported if needed

**Implementation Notes**:
- Find TabCategory type definition (likely near line 200)
- Add `| "all"` to the union type

---

### Task 2: Update Default Active Tab
**Priority**: High  
**Depends On**: Task 1  
**Effort**: 5 minutes

**Description**: Change the default active tab from "personal intelligence" to "all" on initial page load.

**Acceptance Criteria**:
- [ ] activeTab state initializes to "all"
- [ ] Contact page loads with all cards visible
- [ ] No console errors

**Implementation Notes**:
- Locate useState for activeTab (around line 295)
- Change default value from "personal intelligence" to "all"

---

### Task 3: Implement getAllContactCards() Function
**Priority**: High  
**Depends On**: Task 1  
**Effort**: 10 minutes

**Description**: Create a new function that combines all card getter functions to display all cards in unified view.

**Acceptance Criteria**:
- [ ] Function returns array of all cards from all categories
- [ ] Cards are in correct order (Personal → Behavioral → Prospecting)
- [ ] Respects card visibility configuration
- [ ] Handles loading states correctly

**Implementation Notes**:
- Combine results from:
  - getPersonalIntelligenceCards()
  - getBehavioralIntelligenceCards()
  - getOutreachCards()
- Apply .filter(Boolean) to remove null/undefined cards
- Place after existing card getter functions (around line 1500)

---

### Task 4: Implement getAllContactSkeletons() Function
**Priority**: High  
**Depends On**: Task 1  
**Effort**: 10 minutes

**Description**: Create a function that returns all skeleton card types for loading state in "all" tab.

**Acceptance Criteria**:
- [ ] Function returns all skeleton types
- [ ] Skeletons display during loading
- [ ] No console errors

**Implementation Notes**:
- Combine PersonalIntelligenceSkeletons, BehavioralIntelligenceSkeletons, ProspectingIntelligenceSkeletons
- Place after getActiveTabSkeletons() function

---

### Task 5: Update getActiveTabCards() Switch Statement
**Priority**: High  
**Depends On**: Task 3  
**Effort**: 5 minutes

**Description**: Add "all" case to the switch statement that returns appropriate cards.

**Acceptance Criteria**:
- [ ] "all" case returns getAllContactCards()
- [ ] Switch statement compiles without errors
- [ ] Cards display correctly

**Implementation Notes**:
- Add case before default case
- Return getAllContactCards()
- Location: Line ~1532

---

### Task 6: Update getActiveTabSkeletons() Switch Statement
**Priority**: High  
**Depends On**: Task 4  
**Effort**: 5 minutes

**Description**: Add "all" case to skeleton switch statement.

**Acceptance Criteria**:
- [ ] "all" case returns getAllContactSkeletons()
- [ ] Loading state displays all skeleton types
- [ ] No console errors

**Implementation Notes**:
- Add case before default case
- Return getAllContactSkeletons()
- Location: Line ~1545

---

### Task 7: Verify Tab Rendering
**Priority**: Medium  
**Depends On**: Task 1  
**Effort**: 5 minutes

**Description**: Ensure "all" tab appears in the tab navigation and is clickable.

**Acceptance Criteria**:
- [ ] "all" tab appears in tab list
- [ ] Tab is clickable and functional
- [ ] Active tab styling applies correctly

**Implementation Notes**:
- Check tab rendering loop around line 2187
- Verify "all" tab displays with other tabs
- May need to add "all" to tab list if not auto-generated

---

### Task 8: Test Initial Load
**Priority**: High  
**Depends On**: Task 2, Task 3, Task 5  
**Effort**: 10 minutes

**Description**: Verify that opening a contact shows all cards by default without tab switching.

**Acceptance Criteria**:
- [ ] Contact page loads with all cards visible
- [ ] Cards are properly arranged in masonry layout
- [ ] No missing or duplicate cards
- [ ] All card types render correctly

**Testing Steps**:
1. Open a contact from the contact list
2. Verify all Personal Intelligence cards are visible
3. Verify all Behavioral Intelligence cards are visible
4. Verify all Prospecting Intelligence cards are visible
5. Scroll through all cards to ensure complete display

---

### Task 9: Test Tab Filtering
**Priority**: High  
**Depends On**: All previous tasks  
**Effort**: 10 minutes

**Description**: Verify that clicking individual tabs still filters cards correctly.

**Acceptance Criteria**:
- [ ] Clicking "Personal Intelligence" shows only personal cards
- [ ] Clicking "Behavioral Intelligence" shows only behavioral cards
- [ ] Clicking "Prospecting Intelligence" shows only prospecting cards
- [ ] Clicking "all" returns to unified view
- [ ] Tab active state updates correctly

**Testing Steps**:
1. Start with "all" tab active
2. Click "Personal Intelligence" tab
3. Verify only personal cards display
4. Click "Behavioral Intelligence" tab
5. Verify only behavioral cards display
6. Click "Prospecting Intelligence" tab
7. Verify only prospecting cards display
8. Click "all" tab
9. Verify all cards display again

---

### Task 10: Test Loading State
**Priority**: High  
**Depends On**: Task 4, Task 6  
**Effort**: 10 minutes

**Description**: Verify that loading state displays skeleton cards for all card types in "all" tab.

**Acceptance Criteria**:
- [ ] Skeleton cards appear during data loading
- [ ] All card type skeletons are visible
- [ ] Skeletons disappear when data loads
- [ ] No console errors

**Testing Steps**:
1. Open contact with slow network (DevTools throttling)
2. Verify skeleton cards appear for all types
3. Verify skeletons are in masonry layout
4. Wait for data to load
5. Verify skeletons disappear and real cards appear

---

### Task 11: Test Card Visibility Configuration
**Priority**: Medium  
**Depends On**: All previous tasks  
**Effort**: 10 minutes

**Description**: Verify that card visibility configuration from localStorage is respected.

**Acceptance Criteria**:
- [ ] Only enabled cards display
- [ ] Disabled cards don't appear in "all" tab
- [ ] Tab filtering still respects configuration
- [ ] No console errors

**Testing Steps**:
1. Check localStorage for askViviCards configuration
2. Disable a card in configuration
3. Reload contact page
4. Verify disabled card doesn't appear in "all" tab
5. Verify disabled card doesn't appear in filtered tabs

---

### Task 12: Test G010 Error State
**Priority**: Medium  
**Depends On**: All previous tasks  
**Effort**: 10 minutes

**Description**: Verify that G010 error state still limits display to Personal Intelligence tab.

**Acceptance Criteria**:
- [ ] When G010 error occurs, only Personal Intelligence tab is shown
- [ ] "all" tab is hidden or disabled
- [ ] Other tabs are hidden or disabled
- [ ] Personal Intelligence cards display correctly

**Testing Steps**:
1. Trigger G010 error condition (if testable)
2. Verify only Personal Intelligence tab is available
3. Verify all cards display correctly
4. Verify no other tabs are accessible

---

### Task 13: Performance Verification
**Priority**: Medium  
**Depends On**: All previous tasks  
**Effort**: 15 minutes

**Description**: Verify that page load time and rendering performance are acceptable.

**Acceptance Criteria**:
- [ ] Page load time doesn't increase by more than 10%
- [ ] All cards render within 3 seconds
- [ ] No performance degradation in tab switching
- [ ] Memory usage is acceptable

**Testing Steps**:
1. Measure baseline page load time
2. Open contact with "all" tab
3. Measure time to render all cards
4. Check DevTools Performance tab
5. Verify no memory leaks
6. Compare with Company page performance

---

### Task 14: Regression Testing
**Priority**: High  
**Depends On**: All previous tasks  
**Effort**: 20 minutes

**Description**: Verify that no existing functionality is broken by the changes.

**Acceptance Criteria**:
- [ ] All existing card features work identically
- [ ] Card interactions (edit, expand, etc.) work
- [ ] API calls still function correctly
- [ ] No console errors or warnings
- [ ] All existing tests pass

**Testing Steps**:
1. Test card interactions (click, expand, edit)
2. Test API data loading
3. Test error handling
4. Run existing test suite
5. Check browser console for errors
6. Test on different screen sizes

---

## Implementation Order

1. Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6 → Task 7
2. Task 8 → Task 9 → Task 10 → Task 11 → Task 12 → Task 13 → Task 14

**Estimated Total Time**: 2-3 hours

