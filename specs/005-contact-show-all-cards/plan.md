# Implementation Plan: Contact Page - Show All Cards by Default

**Feature**: 005-contact-show-all-cards  
**Status**: Planning  
**Created**: 2026-01-20

---

## Design Decisions

### 1. Default Tab Behavior
- **Decision**: Add "all" as the default active tab on initial load
- **Rationale**: Matches Company page pattern; provides comprehensive view without user interaction
- **Implementation**: Modify `activeTab` state initialization to default to "all"

### 2. Tab Structure
- **Decision**: Keep existing tabs (Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence) AND add "all" option
- **Rationale**: Preserves existing filtering capability while adding unified view
- **Implementation**: Add "all" case to tab switch statement in `getActiveTabCards()`

### 3. Card Rendering Logic
- **Decision**: Reuse existing card getter functions (`getPersonalIntelligenceCards()`, `getBehavioralIntelligenceCards()`, `getOutreachCards()`)
- **Rationale**: Avoids code duplication; maintains consistency with existing logic
- **Implementation**: Create new `getAllContactCards()` function that combines all card getters

### 4. Loading State
- **Decision**: Show all skeleton types when loading in "all" tab
- **Rationale**: Provides visual feedback for all card categories loading
- **Implementation**: Create `getAllContactSkeletons()` function combining all skeleton types

### 5. Masonry Layout
- **Decision**: Use existing Masonry component with same breakpoints as Company page
- **Rationale**: Consistent UX across application
- **Implementation**: Apply same breakpoint configuration: `{ default: 3, 1100: 2, 700: 1 }`

---

## Technical Changes Required

### File: `ContactTabularView.tsx`

#### Change 1: Update Tab Type Definition
- Add "all" to the `TabCategory` type union
- Location: Near line 200 (type definitions)

#### Change 2: Modify Default Tab Initialization
- Change default `activeTab` from "personal intelligence" to "all"
- Location: Line ~295 (useState initialization)

#### Change 3: Create `getAllContactCards()` Function
- Combine results from:
  - `getPersonalIntelligenceCards()`
  - `getBehavioralIntelligenceCards()`
  - `getOutreachCards()`
- Location: After existing card getter functions (around line 1500)

#### Change 4: Create `getAllContactSkeletons()` Function
- Combine all skeleton types for loading state
- Location: After `getActiveTabSkeletons()` function

#### Change 5: Update `getActiveTabCards()` Switch Statement
- Add case for "all" that returns `getAllContactCards()`
- Location: Line ~1532 (switch statement)

#### Change 6: Update `getActiveTabSkeletons()` Switch Statement
- Add case for "all" that returns `getAllContactSkeletons()`
- Location: Line ~1545 (switch statement)

#### Change 7: Update Tab Rendering
- Ensure "all" tab appears in tab list if not already present
- Location: Line ~2187 (tab rendering loop)

---

## Implementation Steps

### Phase 1: Setup (5 minutes)
1. Create feature branch: `005-contact-show-all-cards`
2. Verify current ContactTabularView structure
3. Identify all card getter functions to combine

### Phase 2: Core Implementation (20 minutes)
1. Add "all" to TabCategory type
2. Update default activeTab to "all"
3. Implement `getAllContactCards()` function
4. Implement `getAllContactSkeletons()` function
5. Update `getActiveTabCards()` switch statement
6. Update `getActiveTabSkeletons()` switch statement

### Phase 3: Tab Navigation (10 minutes)
1. Verify tab rendering includes "all" option
2. Test tab switching between "all" and individual tabs
3. Verify tab URL handling (if applicable)

### Phase 4: Testing & Verification (15 minutes)
1. Test initial load shows all cards
2. Test loading state with skeletons
3. Test tab filtering still works
4. Test card visibility configuration respected
5. Test G010 error state behavior
6. Verify no performance regression

---

## Code Patterns to Follow

### Pattern 1: Card Getter Functions
```typescript
const getPersonalIntelligenceCards = () => {
  return [
    // card 1,
    // card 2,
    // ...
  ].filter(Boolean);
};
```

### Pattern 2: Switch Statement in getActiveTabCards
```typescript
case "all":
  return getAllContactCards();
```

### Pattern 3: Masonry Layout
```typescript
<Masonry
  breakpointCols={{ default: 3, 1100: 2, 700: 1 }}
  className="flex w-auto -ml-4"
  columnClassName="pl-4"
>
  {getActiveTabCards()}
</Masonry>
```

---

## Rollback Plan

If issues arise:
1. Revert `activeTab` default back to "personal intelligence"
2. Remove "all" case from switch statements
3. Remove new card getter functions
4. Restore from git if needed

---

## Success Metrics

- [ ] All cards visible on initial load without tab switching
- [ ] Tab filtering works for individual tabs
- [ ] Loading state displays correctly
- [ ] No console errors or warnings
- [ ] Performance metrics unchanged
- [ ] All existing tests pass

