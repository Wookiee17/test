# UI Contract: Copy Icon Spacing Fix

**Date**: February 6, 2026  
**Component**: AskVivi Message Footer  
**Type**: CSS Layout Adjustment

## Current Layout

```tsx
<div className="flex items-center justify-between gap-4 mt-1">
  <p className="text-xs text-muted-foreground">
    {formatTimestamp(message.timestamp)}
  </p>
  <CopyButton text={message.text} className="-mr-1.5 -mb-1.5" />
</div>
```

## Target Layout

```tsx
<div className="flex items-center justify-between mt-1">
  <p className="text-xs text-muted-foreground">
    {formatTimestamp(message.timestamp)}
  </p>
  <CopyButton text={message.text} />
</div>
```

## Visual Requirements

### Spacing
- **Gap between timestamp and copy icon**: 0px (immediately adjacent)
- **Container top margin**: 4px (mt-1)
- **No negative margins** on copy button

### Alignment
- **Vertical alignment**: Centered (items-center)
- **Horizontal distribution**: Space between (justify-between)
- **Responsive behavior**: Consistent across all breakpoints

### Interactive States
- **Copy button opacity**: 0 by default, 100 on hover/focus
- **Hover background**: background/20
- **Transition**: 200ms duration

## Acceptance Criteria

1. **Visual Alignment**: Copy icon appears directly next to timestamp without gaps
2. **Responsive Consistency**: Layout works on mobile, tablet, and desktop
3. **Functionality Preservation**: Copy feature works unchanged
4. **Hover States**: Copy button appears/disappears smoothly
5. **No Layout Shift**: Changes don't affect other message elements

## Testing Matrix

| Viewport | Expected Behavior | Test Method |
|----------|-------------------|-------------|
| Mobile (<640px) | Icon adjacent to timestamp | Visual inspection |
| Tablet (640px-1024px) | Icon adjacent to timestamp | Visual inspection |
| Desktop (>1024px) | Icon adjacent to timestamp | Visual inspection |
| All sizes | Copy functionality works | Click test |
| All sizes | Hover states work | Hover test |

## Implementation Notes

- Change is isolated to message footer layout
- No impact on message content or other UI elements
- Maintains existing TailwindCSS utility class patterns
