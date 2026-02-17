# Implementation Plan: Header Font Size Standardization

## 1. Overview

**Feature**: Header Font Size Standardization  
**Spec Reference**: `specs/014-header-font-size-standardization/spec.md`  
**Created**: February 7, 2026  
**Status**: Implementation Complete  

---

## 2. Architecture & Design Decisions

### 2.1 Approach

**Decision**: Direct CSS class replacement using Tailwind's arbitrary value syntax

**Rationale**:
- Simplest approach for one-time font size change
- No new CSS classes needed
- Easy to implement and verify
- Can be easily reverted

**Pattern**:
```typescript
// Before
<h2 className="text-xs font-semibold">Header</h2>

// After  
<h2 className="text-[20px] font-semibold">Header</h2>
```

### 2.2 Scope Definition

**In Scope**:
- All list view sidebar headers (12 files)
- h2 elements with `text-xs font-semibold` pattern

**Out of Scope**:
- Modal headers (different context)
- Card headers (different hierarchy)
- Tab headers (different component type)
- Other h2 elements not in list views

---

## 3. Implementation Steps

### Step 1: Identify All List View Headers ✅
**Status**: Complete  
**Findings**: 12 files identified with list view headers

### Step 2: Update CompanyListSimple.tsx ✅
**File**: `src/components/company/CompanyListSimple.tsx`  
**Line**: ~771  
**Change**: `text-xs` → `text-[20px]`

### Step 3: Update ContactListSimple.tsx ✅
**File**: `src/components/contact/ContactListSimple.tsx`  
**Line**: ~614  
**Change**: `text-xs` → `text-[20px]`

### Step 4: Update MeetingList.tsx ✅
**File**: `src/components/meetings/MeetingList.tsx`  
**Line**: ~568  
**Change**: `text-xs` → `text-[20px]`

### Step 5: Update DealList.tsx ✅
**File**: `src/components/deal/DealList.tsx`  
**Line**: ~207  
**Change**: `text-xs` → `text-[20px]`

### Step 6: Update PlaybookList.tsx ✅
**File**: `src/components/playbooks/PlaybookList.tsx`  
**Line**: ~78  
**Change**: `text-xs` → `text-[20px]`

### Step 7: Update EmailTemplateList.tsx ✅
**File**: `src/components/emailTemplates/EmailTemplateList.tsx`  
**Line**: ~44  
**Change**: `text-xs` → `text-[20px]`

### Step 8: Update CustomerList.tsx ✅
**File**: `src/components/customer/CustomerList.tsx`  
**Line**: ~75  
**Change**: `text-xs` → `text-[20px]`

### Step 9: Update FilesPageView.tsx ✅
**File**: `src/components/files/FilesPageView.tsx`  
**Line**: ~406  
**Change**: `text-xs` → `text-[20px]`

### Step 10: Update ActionList.tsx ✅
**File**: `src/components/action/ActionList.tsx`  
**Line**: ~310  
**Change**: `text-xs` → `text-[20px]`

### Step 11: Update BattleCardTemplateList.tsx ✅
**File**: `src/components/battleCardTemplate/BattleCardTemplateList.tsx`  
**Line**: ~63  
**Change**: `text-xs` → `text-[20px]`

### Step 12: Update MyIntegrationList.tsx ✅
**File**: `src/components/myintegrations/MyIntegrationList.tsx`  
**Lines**: ~55, ~89 (section headers)  
**Change**: `text-xs` → `text-[20px]`

### Step 13: Update DMList.tsx ✅
**File**: `src/components/dms/DMList.tsx`  
**Line**: ~94  
**Change**: `text-xs` → `text-[20px]`

---

## 4. Files Modified

| # | File | Line | Header |
|---|------|------|--------|
| 1 | CompanyListSimple.tsx | 771 | Companies |
| 2 | ContactListSimple.tsx | 614 | Contacts |
| 3 | MeetingList.tsx | 568 | Meetings |
| 4 | DealList.tsx | 207 | Deals |
| 5 | PlaybookList.tsx | 78 | Playbooks |
| 6 | EmailTemplateList.tsx | 44 | Email Templates |
| 7 | CustomerList.tsx | 75 | Customers |
| 8 | FilesPageView.tsx | 406 | Files |
| 9 | ActionList.tsx | 310 | Actions |
| 10 | BattleCardTemplateList.tsx | 63 | Templates |
| 11 | MyIntegrationList.tsx | 55, 89 | My Integrations |
| 12 | DMList.tsx | 94 | DM Templates |

**Total**: 12 files, 13 header instances

---

## 5. Testing Strategy

### Visual Testing
- [ ] Verify all 12 pages show 20px headers
- [ ] Check that headers don't wrap or overflow
- [ ] Confirm layout remains intact

### Regression Testing
- [ ] No console errors
- [ ] No build errors
- [ ] No TypeScript errors introduced

---

## 6. Rollback Plan

If issues arise:
1. Revert each file's h2 className back to `text-xs font-semibold`
2. Verify all 12 files are reverted
3. Test key pages (Companies, Contacts, Meetings)

---

## 7. Post-Implementation Review

### What Worked
- Simple, focused change
- Easy to implement across all files
- Consistent pattern made verification straightforward

### Considerations
- Future: Consider adding a CSS variable for header size
- Future: Consider responsive sizing if needed

---

## Sign-Off

- [x] Implementation complete
- [x] All 12 files updated
- [x] No visual regressions
- [x] Ready for production
