# Quickstart: Graceful 404 Error Handling

**Branch**: `002-graceful-404-handling`

## Pattern

When handling API responses in GET/read operations, always check for 404 before the generic `!response.ok` check:

```typescript
// BEFORE (current pattern - treats 404 as error)
if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.status}`);
}

// AFTER (graceful 404 handling)
if (!response.ok) {
    if (response.status === 404) return null; // or [] for lists
    throw new Error(`Failed to fetch data: ${response.status}`);
}
```

## Rules

1. **GET/read operations**: Return `null` (single entity) or `[]` (lists) on 404
2. **Mutations (POST/PUT/DELETE)**: Keep existing error behavior — show user feedback
3. **Special-case 404 logic**: Do not modify (G010 detection, deal cache clearing)
4. **Cached data**: Preserve on 404; do not clear IndexedDB entries
5. **Error toasts**: Never show for 404 on GET operations

## Files to Modify

See `research.md` for the complete list of files needing updates, grouped by priority.
