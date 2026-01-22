# Testing Guide: Contact Page - Show All Cards by Default

**Feature**: 005-contact-show-all-cards  
**Status**: Ready for Testing  
**Date**: 2026-01-20

---

## Quick Start Testing

### 1. Initial Load Test
**Steps**:
1. Navigate to the Contact page
2. Click on any contact from the contact list
3. Observe the page load

**Expected Results**:
- ✅ "All" tab appears first in the tab navigation
- ✅ "All" tab is active (highlighted)
- ✅ All available cards display in masonry layout
- ✅ Cards are organized: Personal Intelligence → Behavioral Intelligence → Prospecting Intelligence
- ✅ No tab switching required to see all information

### 2. Tab Navigation Test
**Steps**:
1. From the "All" tab view, click "Personal Intelligence" tab
2. Verify cards display correctly
3. Click "Behavioral Intelligence" tab
4. Verify cards display correctly
5. Click "Prospecting Intelligence" tab
6. Verify cards display correctly
7. Click "All" tab again
8. Verify all cards return

**Expected Results**:
- ✅ Each tab shows only its category cards
- ✅ Tab active state styling updates correctly
- ✅ "All" tab returns to unified view
- ✅ No console errors

### 3. Loading State Test
**Steps**:
1. Open DevTools (F12)
2. Go to Network tab
3. Set throttling to "Slow 3G"
4. Click on a contact
5. Observe loading state
6. Wait for data to load

**Expected Results**:
- ✅ Skeleton cards appear for all card types
- ✅ Skeletons maintain masonry layout
- ✅ Skeletons disappear when data loads
- ✅ Real cards appear in same positions

### 4. Card Functionality Test
**Steps**:
1. On the "All" tab, interact with cards:
   - Click edit buttons if available
   - Expand collapsible sections
   - Click links
2. Verify all interactions work

**Expected Results**:
- ✅ All card features work identically
- ✅ No broken functionality
- ✅ No console errors

### 5. Responsive Design Test
**Steps**:
1. Open DevTools (F12)
2. Toggle device toolbar
3. Test on different screen sizes:
   - Desktop (1920px)
   - Tablet (768px)
   - Mobile (375px)

**Expected Results**:
- ✅ Desktop: 3-column masonry layout
- ✅ Tablet: 2-column masonry layout
- ✅ Mobile: 1-column masonry layout
- ✅ Cards properly sized and spaced

---

## Detailed Testing Scenarios

### Scenario A: Fresh Contact Load
**Precondition**: User hasn't viewed this contact before

**Steps**:
1. Click on a new contact
2. Observe initial page state
3. Wait for all data to load

**Verification**:
- [ ] "All" tab is active on initial load
- [ ] All cards visible without user interaction
- [ ] Loading state shows all skeleton types
- [ ] Data loads within 3 seconds
- [ ] No duplicate cards
- [ ] No missing cards

### Scenario B: Tab Switching
**Precondition**: Contact page is loaded with "All" tab active

**Steps**:
1. Click "Personal Intelligence" tab
2. Verify only personal cards show
3. Click "Behavioral Intelligence" tab
4. Verify only behavioral cards show
5. Click "Prospecting Intelligence" tab
6. Verify only prospecting cards show
7. Click "All" tab
8. Verify all cards show again

**Verification**:
- [ ] Tab filtering works correctly
- [ ] Tab active state updates
- [ ] No cards from other categories appear
- [ ] All cards return when clicking "All"
- [ ] Tab animations work smoothly

### Scenario C: Card Visibility Configuration
**Precondition**: Contact page is loaded

**Steps**:
1. Open browser DevTools
2. Go to Application → Local Storage
3. Find "askViviCards" entry
4. Note which cards are enabled (isActive: true)
5. Verify only enabled cards display on page

**Verification**:
- [ ] Only enabled cards appear
- [ ] Disabled cards don't appear in "All" tab
- [ ] Disabled cards don't appear in filtered tabs
- [ ] Configuration is respected

### Scenario D: G010 Error State
**Precondition**: G010 error occurs during contact load

**Steps**:
1. Trigger G010 error (if testable)
2. Observe page state
3. Verify limited display

**Verification**:
- [ ] Only "Personal Intelligence" tab shows
- [ ] "All" tab is hidden or disabled
- [ ] Other tabs are hidden or disabled
- [ ] Personal Intelligence cards display correctly

### Scenario E: Performance Baseline
**Precondition**: Contact page is ready

**Steps**:
1. Open DevTools → Performance tab
2. Start recording
3. Click on a contact
4. Wait for all cards to render
5. Stop recording
6. Analyze metrics

**Verification**:
- [ ] Page load time < 3 seconds
- [ ] First contentful paint < 1.5 seconds
- [ ] All cards render within 3 seconds
- [ ] No long tasks (>50ms)
- [ ] Memory usage stable

---

## Browser Console Checks

### Expected Console Output
```
========== CONTACT TABS STATUS ==========
✅ SHOWN TABS (X): [list of tabs]
❌ HIDDEN TABS (X): [list of tabs]
=========================================
🎯 Active tab set from URL: "all"
```

### Errors to Watch For
- ❌ `Cannot read property 'map' of undefined`
- ❌ `activeTab is not a valid tab`
- ❌ `getAllContactCards is not a function`
- ❌ `Masonry layout calculation failed`
- ❌ Any TypeScript errors

---

## Regression Testing

### Existing Features to Verify
- [ ] Contact edit functionality works
- [ ] Contact list filtering works
- [ ] Contact search works
- [ ] Card interactions (expand, collapse, etc.)
- [ ] API data loading
- [ ] Error handling
- [ ] Toast notifications
- [ ] URL routing (if applicable)

### Cross-Browser Testing
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge

---

## Performance Benchmarks

### Target Metrics
| Metric | Target | Status |
|--------|--------|--------|
| Page Load Time | < 3s | ⏳ |
| First Contentful Paint | < 1.5s | ⏳ |
| All Cards Rendered | < 3s | ⏳ |
| Memory Usage | < 100MB | ⏳ |
| No Long Tasks | 0 tasks > 50ms | ⏳ |

---

## Sign-Off Checklist

### Functionality
- [ ] All cards display on initial load
- [ ] Tab filtering works correctly
- [ ] Loading state displays properly
- [ ] Card interactions work
- [ ] No console errors

### User Experience
- [ ] Masonry layout looks good
- [ ] Tab navigation is intuitive
- [ ] Loading state is clear
- [ ] Responsive on all devices
- [ ] Performance is acceptable

### Code Quality
- [ ] No TypeScript errors
- [ ] No console warnings
- [ ] Code follows existing patterns
- [ ] No performance regressions
- [ ] All tests pass

### Deployment Ready
- [ ] All tests pass
- [ ] No blocking issues
- [ ] Performance acceptable
- [ ] Ready for production

---

## Known Limitations

1. **G010 Error State**: When G010 error occurs, only Personal Intelligence tab is shown (by design)
2. **Card Configuration**: Only enabled cards display (respects localStorage configuration)
3. **Loading Performance**: Depends on API response times (not controlled by this feature)

---

## Rollback Procedure

If critical issues are found:

1. Revert the following changes in `ContactTabularView.tsx`:
   - Remove "all" from URL maps (lines 131-146)
   - Change default activeTab back to "personal intelligence" (line 297)
   - Remove allTab creation (lines 349-372)
   - Remove getAllContactCards() function (lines 1555-1566)
   - Remove "all" case from getActiveTabCards() (lines 1587-1588)
   - Remove "all" case from getActiveTabSkeletons() (lines 1605-1612)

2. Commit rollback changes

3. Notify team of rollback

