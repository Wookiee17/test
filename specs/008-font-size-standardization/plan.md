# Font Size Standardization - Implementation Plan

## Overview
Systematic implementation plan to standardize all font sizes across the SalesLife application from current inconsistent state (headings 16px, body 14px) to standardized state (headings 14px, body 12px).

## Design Decisions

### 1. Centralized Font Size System
- **Decision**: Create single source of truth in `src/styles/fontSizes.ts`
- **Rationale**: Enables consistent updates, easier maintenance, semantic naming
- **Implementation**: TypeScript constants with semantic names (heading, body, caption, etc.)

### 2. Phased Implementation Approach
- **Decision**: Update in priority order (CSS → High Priority → Medium Priority → Low Priority)
- **Rationale**: Reduces risk, allows testing between phases, enables incremental deployment
- **Phases**:
  1. CSS files (2 files, 10 rules) - Foundation
  2. High priority components (5 files, 470+ matches) - Core functionality
  3. Medium priority components (15+ files, 400+ matches) - Extended features
  4. Low priority components (280+ files) - Remaining components

### 3. Chart Components Exception
- **Decision**: Maintain 10-11px for all Recharts components
- **Rationale**: Chart readability requires smaller fonts, already appropriate
- **Implementation**: No changes to chart fontSize declarations

### 4. Tailwind vs Inline Styles
- **Decision**: Prefer Tailwind classes (`text-xs`, `text-sm`) over inline styles
- **Rationale**: Better maintainability, consistent with codebase patterns
- **Fallback**: Use `text-[12px]` custom values where needed

### 5. Migration Path
- **Decision**: Use centralized `fontSizes.ts` as reference during updates
- **Rationale**: Ensures consistency, provides semantic naming
- **Optional**: Can refactor to import from `fontSizes.ts` in future

## Architecture

### Font Size Hierarchy
```
Headings (h1-h6, titles, section headers)
├── 14px (standard heading size)
└── font-weight: 600 (semibold)

Body Text (paragraphs, descriptions, labels)
├── 12px (standard body size)
└── font-weight: 400 (normal)

Chart Text (Recharts labels, tooltips)
├── 10-11px (maintain current)
└── font-weight: varies by element

Captions (metadata, timestamps, hints)
├── 10px (small text)
└── font-weight: 400 (normal)
```

### File Structure
```
src/
├── styles/
│   ├── fontSizes.ts (NEW - centralized definitions)
│   ├── markdown.css (UPDATE - 5 rules)
│   └── globals.css (REVIEW)
├── components/
│   ├── meetings/
│   │   ├── MeetingDescription.css (UPDATE - 5 rules)
│   │   ├── MeetingDetail.tsx (UPDATE - 193 matches)
│   │   └── ... (other components)
│   └── ... (other component directories)
```

## Implementation Phases

### Phase 1: Foundation (CSS Files)
**Duration**: 1-2 hours
**Files**: 2
**Changes**: 10 CSS rules

1. Update `src/styles/markdown.css`
   - Base font-size: 0.875rem → 0.75rem
   - h1: 1.5rem → 0.875rem
   - h2: 1.25rem → 0.875rem
   - h3: 1.125rem → 0.875rem
   - h4,h5,h6: 1rem → 0.875rem

2. Update `src/components/meetings/MeetingDescription.css`
   - h1: 1.25rem → 0.875rem
   - h2: 1.125rem → 0.875rem
   - h3: 1rem → 0.875rem
   - h4,h5,h6: 0.875rem → 0.75rem

3. Review `src/styles/globals.css`
   - Check for any global font-size declarations
   - Update if necessary

### Phase 2: High Priority Components
**Duration**: 4-6 hours
**Files**: 5
**Changes**: 470+ Tailwind class replacements

1. `src/components/meetings/MeetingDetail.tsx` (193 matches)
   - Replace text-sm → text-xs
   - Replace text-base → text-sm
   - Replace text-lg → text-sm
   - Replace text-xl → text-sm
   - Replace text-2xl → text-sm

2. `src/components/deal/DealView.tsx` (72 matches)
   - Standardize all heading classes
   - Standardize all body text classes

3. `src/components/contact/ContactListSimple.tsx` (68 matches)
   - Update contact card styling
   - Fix name and role text sizes

4. `src/components/success/SuccessDetailView.tsx` (67 matches)
   - Update success story cards
   - Fix title and description sizes

5. `src/components/customer/CustomerDetailView.tsx` (63 matches)
   - Update customer information display
   - Apply standardized hierarchy

### Phase 3: Medium Priority Components
**Duration**: 6-8 hours
**Files**: 15+
**Changes**: 400+ Tailwind class replacements

Components (32-56 matches each):
- ContactDetailPanel.tsx
- CompanyListSimple.tsx
- CompanyInsightsModal.tsx
- MeetingDetailsPopup.tsx
- ActionView.tsx
- SuccessStoriesCard.tsx
- AskVivi.tsx
- CompanyInsightsTab.tsx
- ContactTabularView.tsx
- MyIntegrationDetail.tsx
- OrgChartCard.tsx
- SuccessTagsCard.tsx
- SuccessTagsCardNew.tsx
- SuccessCard.tsx
- AddActionForm.tsx
- And 5+ more

### Phase 4: Low Priority Components
**Duration**: 8-12 hours
**Files**: 280+
**Changes**: Remaining matches

- All remaining component files
- Form components
- List components
- Card components
- Chart components (NO CHANGES - only review)

### Phase 5: Testing & Validation
**Duration**: 2-4 hours

1. Visual regression testing
2. Responsive design verification
3. Cross-browser compatibility
4. Performance impact assessment

## Success Criteria

1. **Completeness**: 100% of font size declarations reviewed and updated
2. **Consistency**: All headings are 14px, all body text is 12px
3. **Quality**: No visual regressions or layout breaks
4. **Documentation**: All changes documented in centralized file
5. **Maintainability**: Future font size changes use centralized definitions

## Risk Mitigation

### Risk 1: Visual Regressions
- **Mitigation**: Phased approach with testing between phases
- **Validation**: Visual regression testing suite

### Risk 2: Missed Changes
- **Mitigation**: Comprehensive grep analysis before starting
- **Validation**: Final audit to verify all changes applied

### Risk 3: Chart Component Issues
- **Mitigation**: Explicitly exclude chart components from changes
- **Validation**: Verify chart readability after CSS updates

### Risk 4: Responsive Design Breaks
- **Mitigation**: Test on multiple screen sizes
- **Validation**: Responsive design testing

## Timeline

| Phase | Duration | Start | End |
|---|---|---|---|
| Phase 1: CSS Files | 1-2h | Day 1 | Day 1 |
| Phase 2: High Priority | 4-6h | Day 1-2 | Day 2 |
| Phase 3: Medium Priority | 6-8h | Day 2-3 | Day 3 |
| Phase 4: Low Priority | 8-12h | Day 3-4 | Day 4-5 |
| Phase 5: Testing | 2-4h | Day 5 | Day 5 |
| **Total** | **21-32h** | **Day 1** | **Day 5** |

## Dependencies

- Centralized font size definitions file (`src/styles/fontSizes.ts`) - COMPLETED ✓
- Comprehensive audit report - COMPLETED ✓
- Specification document - COMPLETED ✓

## Rollback Plan

If issues arise:
1. Revert CSS files to original state
2. Revert affected component files
3. Investigate root cause
4. Resume implementation with fixes

## Future Improvements

1. **Extend Tailwind Config**: Add semantic font size classes
   ```js
   theme: {
     fontSize: {
       'heading': '14px',
       'body': '12px',
       'caption': '10px',
     }
   }
   ```

2. **Responsive Font Sizing**: Implement responsive variants
   ```tsx
   <h1 className="text-[12px] md:text-[14px] lg:text-[16px]">
   ```

3. **Component Library**: Create reusable text components
   ```tsx
   <Heading>Title</Heading>
   <Body>Description</Body>
   <Caption>Metadata</Caption>
   ```

4. **Automated Linting**: Add ESLint rules to enforce font size standards

## Approval & Sign-off

- [ ] Specification approved
- [ ] Plan approved
- [ ] Ready to proceed with Phase 1
