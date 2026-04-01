# Quick Start: Invalid ID / Not Found State

**Feature**: Invalid ID / Not Found State
**Branch**: `001-invalid-id-notfound`
**Time**: ~4-6 hours implementation + testing

---

## Overview

This feature adds graceful error handling for invalid entity IDs across Contact, Company, Deal, and Meeting detail pages. Instead of showing blank screens or errors, users see a friendly "No data found for [Entity]" message with navigation options.

---

## Files to Create

### 1. NotFoundState Component

**Path**: `src/components/ui/NotFoundState.tsx`

A reusable, shadcn/ui-based component that displays a not-found message with navigation actions.

**Props**:
```typescript
interface NotFoundStateProps {
  entityType: "Contact" | "Company" | "Deal" | "Meeting";
  onReturnHome?: () => void;
  onViewList?: () => void;
}
```

**Key Features**:
- Centered card layout (use shadcn/ui Card component)
- Message: "No data found for {entityType}"
- Two action buttons: "View all {entityTypes}" and "Return to Home"
- Consistent styling with existing UI (Tailwind + shadcn/ui)
- Accessible: proper ARIA labels, keyboard navigation

**Styling Reference**:
- Use `cn()` from `@/lib/utils` for conditional classes
- Tailwind utilities for layout (flexbox, padding, etc.)
- shadcn/ui components: Card, CardContent, CardHeader, Button
- Match existing component styling (see other detail views)

---

## Files to Modify

### 2. ContactDetail.tsx

**Path**: `src/components/contact/ContactDetail.tsx`

**Changes**:
1. Import NotFoundState component
2. In the data fetching logic (TanStack Query), add error handling for status 404
3. Add conditional render: if `error?.status === 404`, show NotFoundState
4. Pass `entityType="Contact"`, navigation callbacks

**Pattern**:
```typescript
const { data, isLoading, error, isError } = useQuery(...);

if (isLoading) return <ContactDetailSkeleton />;

// NEW
if (error?.status === 404) {
  return (
    <NotFoundState
      entityType="Contact"
      onViewList={() => navigate("/c/")}
      onReturnHome={() => navigate("/")}
    />
  );
}

if (isError) return <ErrorMessage error={error} />;
return <ContactDetailContent data={data} />;
```

---

### 3. CompanyDetail.tsx

**Path**: `src/components/company/CompanyDetail.tsx`

**Changes**: Same pattern as ContactDetail
- Import NotFoundState
- Catch 404 errors
- Display NotFoundState with `entityType="Company"`
- Navigate to `/a/` (companies list) and `/` (home)

---

### 4. DealView.tsx

**Path**: `src/components/deal/DealView.tsx`

**Changes**: Same pattern as ContactDetail
- Import NotFoundState
- Catch 404 errors
- Display NotFoundState with `entityType="Deal"`
- Navigate to `/d/` (deals list) and `/` (home)

---

### 5. MeetingDetail.tsx

**Path**: `src/components/meetings/MeetingDetail.tsx`

**Changes**: Same pattern as ContactDetail
- Import NotFoundState
- Catch 404 errors
- Display NotFoundState with `entityType="Meeting"`
- Navigate to `/m/` (meetings list) and `/` (home)

---

## Implementation Checklist

- [ ] Create `NotFoundState.tsx` component
  - [ ] Define TypeScript interface
  - [ ] Build JSX layout (centered card)
  - [ ] Add action buttons with callbacks
  - [ ] Style with Tailwind + shadcn/ui
  - [ ] Add accessibility (ARIA labels, keyboard support)

- [ ] Update ContactDetail.tsx
  - [ ] Import NotFoundState
  - [ ] Add 404 error check
  - [ ] Render NotFoundState with proper props

- [ ] Update CompanyDetail.tsx
  - [ ] Import NotFoundState
  - [ ] Add 404 error check
  - [ ] Render NotFoundState with proper props

- [ ] Update DealView.tsx
  - [ ] Import NotFoundState
  - [ ] Add 404 error check
  - [ ] Render NotFoundState with proper props

- [ ] Update MeetingDetail.tsx
  - [ ] Import NotFoundState
  - [ ] Add 404 error check
  - [ ] Render NotFoundState with proper props

---

## Testing

### Manual Testing

1. **Test Contact Not Found**:
   - Navigate to `/c/nonexistent-id`
   - Verify: NotFoundState displays "No data found for Contact"
   - Click "View all Contacts" → navigate to `/c/`
   - Click "Return to Home" → navigate to `/`

2. **Test Company Not Found**:
   - Navigate to `/a/nonexistent-id`
   - Verify: NotFoundState displays "No data found for Company"
   - Test navigation links

3. **Test Deal Not Found**:
   - Navigate to `/d/nonexistent-id`
   - Verify: NotFoundState displays "No data found for Deal"
   - Test navigation links

4. **Test Meeting Not Found**:
   - Navigate to `/m/nonexistent-id`
   - Verify: NotFoundState displays "No data found for Meeting"
   - Test navigation links

### E2E Testing (Playwright)

Create tests in `tests/e2e/` or similar:

```typescript
test("Contact detail with invalid ID shows not-found state", async ({ page }) => {
  await page.goto("/c/invalid-id-12345");
  await expect(page.getByText("No data found for Contact")).toBeVisible();
  await page.click("text=View all Contacts");
  await expect(page).toHaveURL("/c/");
});

test("Company detail with invalid ID shows not-found state", async ({ page }) => {
  await page.goto("/a/invalid-id-12345");
  await expect(page.getByText("No data found for Company")).toBeVisible();
});

test("Deal detail with invalid ID shows not-found state", async ({ page }) => {
  await page.goto("/d/invalid-id-12345");
  await expect(page.getByText("No data found for Deal")).toBeVisible();
});

test("Meeting detail with invalid ID shows not-found state", async ({ page }) => {
  await page.goto("/m/invalid-id-12345");
  await expect(page.getByText("No data found for Meeting")).toBeVisible();
});
```

---

## Build & Verification

```bash
# Type check
npx tsc --noEmit

# Build
npm run build

# Run E2E tests
npm run test:e2e

# Visual verification
npm run dev
# Navigate to /c/invalid-id, /a/invalid-id, etc.
```

---

## Rollout

1. Test locally in dev environment
2. Commit and push to `001-invalid-id-notfound` branch
3. Create pull request
4. QA review and testing
5. Merge to `main` branch

---

## Success Metrics

✅ All 4 entity types show not-found state on invalid ID
✅ No console errors or error toasts on 404
✅ Navigation links work correctly (to list and home)
✅ UI is consistent with existing design
✅ E2E tests pass for all 4 entity types
✅ Support tickets for "blank page on invalid ID" reduced by 80%

---

## Notes

- **Component location**: `src/components/ui/` (shared shadcn/ui components)
- **No API changes**: Uses existing 404 responses from API
- **No database changes**: Pure frontend feature
- **Testing**: Focus on error path (404) not success path (existing)
- **Styling**: Reuse existing card/button components; no new CSS files
