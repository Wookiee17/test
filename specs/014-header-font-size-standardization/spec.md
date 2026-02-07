# Feature: Header Font Size Standardization

## Overview

**Feature Name**: Header Font Size Standardization  
**Short Name**: `014-header-font-size-standardization`  
**Created**: February 7, 2026  
**Status**: Implementation Complete  
**Priority**: Low  

---

## 1. User Story

As a **user** navigating the Saleslife application,
I want to **see consistent, readable header text across all list views**,
So that **I can easily identify which section I'm in and have a better visual hierarchy**.

---

## 2. Problem Statement

### Current Pain Points
1. **Inconsistent Header Sizes**: List view headers used `text-xs` (12px), making them too small and hard to read
2. **Poor Visual Hierarchy**: Small headers didn't establish clear section boundaries
3. **Inconsistent UX**: Different pages had varying header styles

### User Impact
- Users had difficulty quickly identifying which section they were in
- Small text caused eye strain
- Visual hierarchy was unclear

---

## 3. Goals & Objectives

### Primary Goals
1. **Standardize Header Size**: Change all list view headers from 12px to 20px
2. **Improve Readability**: Larger text is easier to read and scan
3. **Consistent Visual Hierarchy**: All pages should have the same header treatment

### Success Criteria
- All list view headers display at 20px font size
- Headers remain semibold weight for emphasis
- No visual regressions in layout or spacing
- Consistent styling across all pages

---

## 4. User Scenarios

### Scenario 1: Navigating Between Pages
**Given**: User switches between Companies, Contacts, Meetings, etc.  
**When**: They look at the left sidebar header  
**Then**: The header text should be consistently sized at 20px across all pages

**Acceptance Criteria**:
- [ ] Companies header shows at 20px
- [ ] Contacts header shows at 20px
- [ ] Meetings header shows at 20px
- [ ] All other page headers show at 20px

---

## 5. Functional Requirements

### FR1: Header Font Size
**Priority**: High  
**Description**: All list view headers must use 20px font size  
**Acceptance Criteria**:
- Replace `text-xs` with `text-[20px]` in all h2 header elements
- Maintain `font-semibold` weight for emphasis

### FR2: Header Consistency
**Priority**: High  
**Description**: All list view pages must have consistent header styling  
**Acceptance Criteria**:
- Companies, Contacts, Meetings, Deals, Playbooks, Email Templates, Customers, Files, Actions, Battlecards, My Integrations, DMs all updated

---

## 6. Technical Context

### Files Modified
| File | Component | Header Text |
|------|-----------|-------------|
| `CompanyListSimple.tsx` | Companies list | "Companies" |
| `ContactListSimple.tsx` | Contacts list | "Contacts" |
| `MeetingList.tsx` | Meetings list | "Meetings" |
| `DealList.tsx` | Deals list | "Deals" |
| `PlaybookList.tsx` | Playbooks list | "Playbooks" |
| `EmailTemplateList.tsx` | Email templates list | "Email Templates" |
| `CustomerList.tsx` | Customers list | "Customers" |
| `FilesPageView.tsx` | Files page | "Files" |
| `ActionList.tsx` | Actions list | "Actions" |
| `BattleCardTemplateList.tsx` | Battlecards list | "Templates" |
| `MyIntegrationList.tsx` | Integrations list | "My Integrations" |
| `DMList.tsx` | DM templates list | "DM Templates" |

### Change Pattern
**Before**:
```tsx
<h2 className="text-xs font-semibold">Header Name</h2>
```

**After**:
```tsx
<h2 className="text-[20px] font-semibold">Header Name</h2>
```

---

## 7. UI/UX Requirements

### Header Styling
- Font size: 20px (`text-[20px]`)
- Font weight: Semibold (`font-semibold`)
- Position: Left-aligned in sidebar header
- Container: `p-4 flex justify-between items-center`

### Visual Hierarchy
- Headers should be the most prominent text in the sidebar
- Clear distinction between header and list items
- Consistent spacing across all pages

---

## 8. Success Metrics

### Visual Metrics
- **Font Size**: All headers at exactly 20px
- **Consistency**: 100% of list views updated
- **Readability**: Improved scanning and identification

### Technical Metrics
- **Files Changed**: 12 files
- **Lines Changed**: ~12 lines (one per file)
- **Zero Breaking Changes**: No functional changes, only styling

---

## 9. Assumptions & Dependencies

### Assumptions
1. Users prefer larger, more readable headers
2. 20px provides good balance between prominence and space
3. No downstream components depend on `text-xs` class

### Dependencies
- Tailwind CSS for styling
- Existing sidebar layout structure

---

## 10. Out of Scope

1. Changing header colors or backgrounds
2. Modifying header positioning or layout
3. Adding new header elements
4. Changing font families
5. Responsive behavior changes (headers already responsive)

---

## 11. Notes & Considerations

### Implementation Notes
- Simple find-and-replace operation
- No state changes or logic modifications
- Purely visual/CSS change
- Can be easily reverted if needed

### Testing Notes
- Visual regression testing recommended
- Check all 12 pages manually
- Verify no layout shifts occur

---

## 12. Implementation Summary

**Total Files Modified**: 12  
**Total Lines Changed**: 12  
**Change Type**: CSS/Tailwind class update  
**Risk Level**: Very Low  
**Rollback Complexity**: Very Easy
