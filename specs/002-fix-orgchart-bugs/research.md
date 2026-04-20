# Research: OrgChart Bug Fixes — Scroll & 409 Error Message

## Bug 1: Reports-To Dropdown Not Scrollable

### Root Cause

**File**: `src/components/company/orgChartComponents/AddPersonModal.tsx`
**Line**: 496

```tsx
<CommandList>
  <CommandEmpty>No results found.</CommandEmpty>
  <CommandGroup>
    ...items...
  </CommandGroup>
</CommandList>
```

The `CommandList` component (from shadcn/ui, which wraps Radix's Command primitive) has no height constraint. By default, `CommandList` renders as a plain `<div>` with `role="listbox"` and no overflow styling. When the list of managers grows, it expands indefinitely, overflowing the Popover without scroll.

### Decision

Add `className="max-h-[200px] overflow-y-auto"` to the `<CommandList>` element.

- `max-h-[200px]`: Limits the list to ~5-6 visible items before scrolling kicks in. This matches the visual shown in the screenshot (6 items visible = appropriate cap).
- `overflow-y-auto`: Shows a scrollbar only when content overflows.

### Rationale

- shadcn/ui's own `Command` examples in their docs explicitly use `CommandList` with `max-h-[...] overflow-y-auto` for scrollable lists.
- Other dropdowns in the codebase (e.g., Select components) use similar patterns.
- No change to logic, state, search filtering, or keyboard navigation — those are handled by the Radix `Command` primitive itself, which works correctly with overflow containers.

### Alternatives Considered

| Alternative | Rejected Because |
|-------------|-----------------|
| `overflow-y: scroll` (always visible scrollbar) | Unnecessary scrollbar when list is short |
| `max-h-[300px]` | Taller than viewport on smaller screens; 200px is safer |
| CSS on `PopoverContent` | Would clip the entire popover, not just the list |

---

## Bug 2: My OrgChart / Buying Committee 409 Error Message

### Root Cause

**File**: `src/components/company/orgChartComponents/OrgChart.tsx`

**Location 1 — Buying Committee** (line ~186):
```tsx
if (resp.status === 409) {
  toast({ title: 'Already Added', description: 'Person is already added', variant: 'destructive' });
  return;
}
```

**Location 2 — My OrgChart** (line ~1287):
```tsx
if (resp.status === 409) {
  toast({ title: 'Already Added', description: 'Person is already added', variant: 'destructive' });
  await fetchOrgChartData();
  return;
}
```

Both handlers exist and fire correctly on 409. The message content is "Person is already added" — the user wants "Person already exists" (clearer, industry-standard language for a conflict error).

### Decision

Update both 409 toast handlers to:
```tsx
toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
```

- `title`: "Person already exists" — directly matches user requirement
- `description`: "This person has already been added." — provides action context

### Rationale

- User explicitly requested "person already exists" as the message
- Consistent with industry-standard 409 Conflict UX language ("already exists" vs. "already added")
- Both Buying Committee and My OrgChart flows use the same message for consistency (per clarification: both flows are in scope)

### Alternatives Considered

| Alternative | Rejected Because |
|-------------|-----------------|
| Keep "Already Added" title | User reported this as confusing |
| Show response body content | Could expose internal error details to users |
| Single combined handler | Code paths are structurally different (one refreshes data, one doesn't) |
