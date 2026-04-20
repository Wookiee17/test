# Quickstart: OrgChart Bug Fixes

## Fix 1 — Reports-To Dropdown Scroll

**File**: [src/components/company/orgChartComponents/AddPersonModal.tsx](../../../src/components/company/orgChartComponents/AddPersonModal.tsx)

**Change** (line 496):
```tsx
// Before
<CommandList>

// After
<CommandList className="max-h-[200px] overflow-y-auto">
```

**Test**:
1. Open any company org chart with 6+ people
2. Open "Edit Person" or "Add Person" modal
3. Click the "Reports To" dropdown
4. Verify list is scrollable when it has more items than fit in 200px height

---

## Fix 2 — 409 Error Message

**File**: [src/components/company/orgChartComponents/OrgChart.tsx](../../../src/components/company/orgChartComponents/OrgChart.tsx)

**Change 1** — Buying Committee handler (~line 186):
```tsx
// Before
toast({ title: 'Already Added', description: 'Person is already added', variant: 'destructive' });

// After
toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
```

**Change 2** — My OrgChart handler (~line 1287):
```tsx
// Before
toast({ title: 'Already Added', description: 'Person is already added', variant: 'destructive' });

// After
toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
```

**Test**:
1. In "My OrgChart" view, try adding a person who is already in the chart
2. Verify toast shows "Person already exists" (not "Already Added")
3. In "Buying Committee" view, repeat the same test
4. Verify the modal stays open after the error toast
