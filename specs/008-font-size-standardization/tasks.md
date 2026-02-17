# Font Size Standardization - Implementation Tasks

## Task Overview
Complete font size standardization across SalesLife application. Convert headings from 16px to 14px and body text from 14px to 12px.

**Total Tasks**: 25
**Estimated Duration**: 21-32 hours
**Priority**: High

---

## Phase 1: Foundation & Setup (Tasks 1-3)

### Task 1: Verify Centralized Font Size Definitions
**Status**: ✅ COMPLETED
**Duration**: 15 minutes
**Priority**: CRITICAL

**Acceptance Criteria**:
- [ ] `src/styles/fontSizes.ts` exists and contains all font size constants
- [ ] Semantic naming is clear (heading, body, caption, etc.)
- [ ] Tailwind migration map is documented
- [ ] CSS class and inline style helpers are provided
- [ ] File is properly exported for use in components

**Implementation Notes**:
- File created at: `src/styles/fontSizes.ts`
- Contains: FONT_SIZES object, TAILWIND_MIGRATION map, fontSizeClasses, fontSizeStyles
- Ready for reference during component updates

---

### Task 2: Create Comprehensive Audit Report
**Status**: ✅ COMPLETED
**Duration**: 1 hour
**Priority**: CRITICAL

**Acceptance Criteria**:
- [ ] Audit report identifies all 305 files with font size declarations
- [ ] Report documents 2,900+ Tailwind text-* class instances
- [ ] Report documents 100+ inline fontSize declarations
- [ ] Chart components are identified as "no changes needed"
- [ ] Files are prioritized by match count
- [ ] Specific change patterns are documented

**Implementation Notes**:
- File created at: `specs/008-font-size-standardization/FONT_SIZE_AUDIT_REPORT.md`
- Contains: Executive summary, detailed analysis, implementation strategy
- Includes: Change list, statistics, migration checklist

---

### Task 3: Create Implementation Plan
**Status**: ✅ COMPLETED
**Duration**: 45 minutes
**Priority**: CRITICAL

**Acceptance Criteria**:
- [ ] Plan document exists with clear phases
- [ ] Design decisions are documented
- [ ] Architecture is defined
- [ ] Timeline is realistic
- [ ] Risk mitigation strategies are included
- [ ] Success criteria are measurable

**Implementation Notes**:
- File created at: `specs/008-font-size-standardization/plan.md`
- Contains: 5 implementation phases, design decisions, timeline
- Includes: Risk mitigation, rollback plan, future improvements

---

## Phase 2: CSS Files Update (Tasks 4-6)

### Task 4: Update `src/styles/markdown.css`
**Status**: PENDING
**Duration**: 20 minutes
**Priority**: HIGH
**Dependencies**: Task 1

**Changes Required**:
```diff
- .markdown-content { font-size: 0.875rem; }
+ .markdown-content { font-size: 0.75rem; }

- .markdown-content h1 { font-size: 1.5rem; }
+ .markdown-content h1 { font-size: 0.875rem; }

- .markdown-content h2 { font-size: 1.25rem; }
+ .markdown-content h2 { font-size: 0.875rem; }

- .markdown-content h3 { font-size: 1.125rem; }
+ .markdown-content h3 { font-size: 0.875rem; }

- .markdown-content h4,
- .markdown-content h5,
- .markdown-content h6 { font-size: 1rem; }
+ .markdown-content h4,
+ .markdown-content h5,
+ .markdown-content h6 { font-size: 0.875rem; }
```

**Acceptance Criteria**:
- [ ] All 5 CSS rules updated
- [ ] File syntax is valid
- [ ] No unintended changes to other rules
- [ ] Changes match specification exactly

---

### Task 5: Update `src/components/meetings/MeetingDescription.css`
**Status**: PENDING
**Duration**: 20 minutes
**Priority**: HIGH
**Dependencies**: Task 1

**Changes Required**:
```diff
- .meeting-description h1 { font-size: 1.25rem; }
+ .meeting-description h1 { font-size: 0.875rem; }

- .meeting-description h2 { font-size: 1.125rem; }
+ .meeting-description h2 { font-size: 0.875rem; }

- .meeting-description h3 { font-size: 1rem; }
+ .meeting-description h3 { font-size: 0.875rem; }

- .meeting-description h4,
- .meeting-description h5,
- .meeting-description h6 { font-size: 0.875rem; }
+ .meeting-description h4,
+ .meeting-description h5,
+ .meeting-description h6 { font-size: 0.75rem; }
```

**Acceptance Criteria**:
- [ ] All 5 CSS rules updated
- [ ] File syntax is valid
- [ ] No unintended changes to other rules
- [ ] Changes match specification exactly

---

### Task 6: Review `src/styles/globals.css`
**Status**: PENDING
**Duration**: 15 minutes
**Priority**: MEDIUM
**Dependencies**: Task 1

**Acceptance Criteria**:
- [ ] File reviewed for font-size declarations
- [ ] Any global font-size rules identified
- [ ] Changes documented (if any)
- [ ] No unintended side effects

---

## Phase 3: High Priority Components (Tasks 7-11)

### Task 7: Update `src/components/meetings/MeetingDetail.tsx`
**Status**: PENDING
**Duration**: 1.5 hours
**Priority**: CRITICAL
**Dependencies**: Task 4, Task 5
**Matches**: 193

**Changes Required**:
- Replace all `text-sm` with `text-xs` or `text-[12px]`
- Replace all `text-base` with `text-sm` or `text-[14px]`
- Replace all `text-lg` with `text-sm` or `text-[14px]`
- Replace all `text-xl` with `text-sm` or `text-[14px]`
- Replace all `text-2xl` with `text-sm` or `text-[14px]`

**Acceptance Criteria**:
- [ ] All 193 font size related matches reviewed
- [ ] Tailwind classes updated appropriately
- [ ] Component renders without errors
- [ ] Visual appearance matches specification
- [ ] No layout breaks or regressions

---

### Task 8: Update `src/components/deal/DealView.tsx`
**Status**: PENDING
**Duration**: 1 hour
**Priority**: CRITICAL
**Dependencies**: Task 4, Task 5
**Matches**: 72

**Changes Required**:
- Standardize all heading classes to 14px
- Standardize all body text classes to 12px
- Review inline fontSize declarations (maintain chart sizes)

**Acceptance Criteria**:
- [ ] All 72 font size related matches reviewed
- [ ] Heading and body text standardized
- [ ] Chart components unchanged
- [ ] Component renders without errors
- [ ] Visual appearance matches specification

---

### Task 9: Update `src/components/contact/ContactListSimple.tsx`
**Status**: PENDING
**Duration**: 1 hour
**Priority**: CRITICAL
**Dependencies**: Task 4, Task 5
**Matches**: 68

**Changes Required**:
- Update contact card styling
- Fix name text (heading) to 14px
- Fix role/subtitle text (body) to 12px

**Acceptance Criteria**:
- [ ] All 68 font size related matches reviewed
- [ ] Contact card styling standardized
- [ ] Name and role text sizes correct
- [ ] Component renders without errors
- [ ] Visual appearance matches specification

---

### Task 10: Update `src/components/success/SuccessDetailView.tsx`
**Status**: PENDING
**Duration**: 1 hour
**Priority**: CRITICAL
**Dependencies**: Task 4, Task 5
**Matches**: 67

**Changes Required**:
- Update success story card styling
- Fix title text to 14px
- Fix description text to 12px

**Acceptance Criteria**:
- [ ] All 67 font size related matches reviewed
- [ ] Success story cards standardized
- [ ] Title and description sizes correct
- [ ] Component renders without errors
- [ ] Visual appearance matches specification

---

### Task 11: Update `src/components/customer/CustomerDetailView.tsx`
**Status**: PENDING
**Duration**: 1 hour
**Priority**: CRITICAL
**Dependencies**: Task 4, Task 5
**Matches**: 63

**Changes Required**:
- Update customer information display
- Apply standardized font size hierarchy
- Fix all heading and body text sizes

**Acceptance Criteria**:
- [ ] All 63 font size related matches reviewed
- [ ] Customer information display standardized
- [ ] Font size hierarchy applied correctly
- [ ] Component renders without errors
- [ ] Visual appearance matches specification

---

## Phase 4: Medium Priority Components (Tasks 12-26)

### Task 12: Update `src/components/contact/ContactDetailPanel.tsx`
**Status**: PENDING
**Duration**: 45 minutes
**Priority**: HIGH
**Dependencies**: Task 4, Task 5
**Matches**: 56

**Acceptance Criteria**:
- [ ] All 56 font size related matches reviewed
- [ ] Heading and body text standardized
- [ ] Component renders without errors

---

### Task 13: Update `src/components/company/CompanyListSimple.tsx`
**Status**: PENDING
**Duration**: 45 minutes
**Priority**: HIGH
**Dependencies**: Task 4, Task 5
**Matches**: 52

**Acceptance Criteria**:
- [ ] All 52 font size related matches reviewed
- [ ] Company card styling standardized
- [ ] Component renders without errors

---

### Task 14: Update `src/components/company/CompanyInsightsModal.tsx`
**Status**: PENDING
**Duration**: 45 minutes
**Priority**: HIGH
**Dependencies**: Task 4, Task 5
**Matches**: 47

**Acceptance Criteria**:
- [ ] All 47 font size related matches reviewed
- [ ] Modal content styling standardized
- [ ] Component renders without errors

---

### Task 15: Update `src/components/meetings/MeetingDetailsPopup.tsx`
**Status**: PENDING
**Duration**: 45 minutes
**Priority**: HIGH
**Dependencies**: Task 4, Task 5
**Matches**: 46

**Acceptance Criteria**:
- [ ] All 46 font size related matches reviewed
- [ ] Popup content styling standardized
- [ ] Component renders without errors

---

### Task 16: Update `src/components/action/ActionView.tsx`
**Status**: PENDING
**Duration**: 45 minutes
**Priority**: HIGH
**Dependencies**: Task 4, Task 5
**Matches**: 44

**Acceptance Criteria**:
- [ ] All 44 font size related matches reviewed
- [ ] Action view styling standardized
- [ ] Component renders without errors

---

### Task 17: Update `src/components/meetings/SuccessStoriesCard.tsx`
**Status**: PENDING
**Duration**: 30 minutes
**Priority**: MEDIUM
**Dependencies**: Task 4, Task 5
**Matches**: 34

**Acceptance Criteria**:
- [ ] All 34 font size related matches reviewed
- [ ] Card styling standardized
- [ ] Component renders without errors

---

### Task 18: Update `src/components/askVivi/AskVivi.tsx`
**Status**: PENDING
**Duration**: 30 minutes
**Priority**: MEDIUM
**Dependencies**: Task 4, Task 5
**Matches**: 33

**Acceptance Criteria**:
- [ ] All 33 font size related matches reviewed
- [ ] Component styling standardized
- [ ] Component renders without errors

---

### Task 19: Update `src/components/company/CompanyInsightsTab.tsx`
**Status**: PENDING
**Duration**: 30 minutes
**Priority**: MEDIUM
**Dependencies**: Task 4, Task 5
**Matches**: 32

**Acceptance Criteria**:
- [ ] All 32 font size related matches reviewed
- [ ] Tab content styling standardized
- [ ] Chart components unchanged (10-11px maintained)
- [ ] Component renders without errors

---

### Task 20: Update `src/components/contact/ContactTabularView.tsx`
**Status**: PENDING
**Duration**: 30 minutes
**Priority**: MEDIUM
**Dependencies**: Task 4, Task 5
**Matches**: 32

**Acceptance Criteria**:
- [ ] All 32 font size related matches reviewed
- [ ] Tabular view styling standardized
- [ ] Component renders without errors

---

### Task 21: Update `src/components/myintegrations/MyIntegrationDetail.tsx`
**Status**: PENDING
**Duration**: 30 minutes
**Priority**: MEDIUM
**Dependencies**: Task 4, Task 5
**Matches**: 32

**Acceptance Criteria**:
- [ ] All 32 font size related matches reviewed
- [ ] Integration detail styling standardized
- [ ] Component renders without errors

---

### Task 22: Update Remaining Card Components (15+ files)
**Status**: PENDING
**Duration**: 2 hours
**Priority**: MEDIUM
**Dependencies**: Task 4, Task 5
**Files**: OrgChartCard, SuccessTagsCard, SuccessTagsCardNew, SuccessCard, AddActionForm, ContactEmailsCard, EmailTemplateForm, PlaybookDetailView, DMForm, AddPlaybookForm, ManageBattleCardEdit, ActionList, AskViviSimple, CompanyOverviewCard, SearchTagsCard, PreviewModal, ManageBattleCardView, SoundBitesCard, OnboardingForm, AskViviContact, DMList, CompetitorsCard, EmailPersonalizationCard, CreatePromptForm, AddUserForm, CorporateInfoCard, ProductsCard, OrgChart, FilesPageView, CompanyTabularView, PersonDetailsModal, EditUserForm, FilesSidebar, EmailTemplatesCard, EmailTemplateView, FinancialOverviewCard, FundingEventsCard, IntellectualPropertyCard, ServicesCard, StockInfoCard

**Acceptance Criteria**:
- [ ] All 15+ files reviewed and updated
- [ ] Heading and body text standardized
- [ ] Components render without errors
- [ ] No visual regressions

---

### Task 23: Update Remaining Component Files (280+ files)
**Status**: PENDING
**Duration**: 8 hours
**Priority**: LOW
**Dependencies**: Task 4, Task 5
**Files**: All remaining files with font size declarations

**Acceptance Criteria**:
- [ ] All 280+ files reviewed
- [ ] Font size declarations standardized
- [ ] Chart components verified (no changes)
- [ ] All components render without errors

---

## Phase 5: Testing & Validation (Tasks 24-25)

### Task 24: Visual Regression Testing
**Status**: PENDING
**Duration**: 1.5 hours
**Priority**: HIGH
**Dependencies**: Tasks 7-23

**Test Cases**:
- [ ] Verify all headings display at 14px
- [ ] Verify all body text displays at 12px
- [ ] Verify chart text remains 10-11px
- [ ] Verify no layout breaks
- [ ] Verify responsive design still works
- [ ] Test on multiple screen sizes (mobile, tablet, desktop)
- [ ] Test in different browsers (Chrome, Firefox, Safari, Edge)

**Acceptance Criteria**:
- [ ] No visual regressions detected
- [ ] All text sizes match specification
- [ ] Layout integrity maintained
- [ ] Responsive design verified

---

### Task 25: Final Audit & Documentation
**Status**: PENDING
**Duration**: 1 hour
**Priority**: HIGH
**Dependencies**: Tasks 7-24

**Acceptance Criteria**:
- [ ] All changes documented
- [ ] Audit report updated with completion status
- [ ] Migration checklist marked complete
- [ ] No outstanding font size inconsistencies
- [ ] Centralized font size definitions ready for future use

---

## Summary

| Phase | Tasks | Duration | Status |
|---|---|---|---|
| Phase 1: Foundation | 1-3 | 2 hours | ✅ COMPLETED |
| Phase 2: CSS Files | 4-6 | 1 hour | PENDING |
| Phase 3: High Priority | 7-11 | 5 hours | PENDING |
| Phase 4: Medium Priority | 12-23 | 10 hours | PENDING |
| Phase 5: Testing | 24-25 | 2.5 hours | PENDING |
| **Total** | **25** | **20.5 hours** | **IN PROGRESS** |

## Notes

- All tasks include specific acceptance criteria
- Dependencies are clearly marked
- Estimated durations are conservative
- Chart components are explicitly excluded from changes
- Testing is critical before deployment
- Centralized font size definitions file is ready for reference

## Next Steps

1. ✅ Complete Phase 1 (Foundation & Setup)
2. ⏳ Begin Phase 2 (CSS Files Update)
3. ⏳ Continue with Phase 3 (High Priority Components)
4. ⏳ Complete Phase 4 (Medium Priority Components)
5. ⏳ Execute Phase 5 (Testing & Validation)
