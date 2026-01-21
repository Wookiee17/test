# Testing Guide: Competitors Card Zoom Responsive Fix

## Manual Testing Steps

### Test 1: Button Visibility at Different Zoom Levels
1. Navigate to Company page > Industry Intelligence tab
2. Locate the Competitors card
3. Test at each zoom level:
   - **75% zoom**: Button should appear/disappear correctly based on content height
   - **100% zoom**: Button should appear/disappear correctly based on content height
   - **125% zoom**: Button should appear/disappear correctly based on content height
   - **150% zoom**: Button should appear/disappear correctly based on content height

### Test 2: Zoom While Page is Open
1. Open Company page with Competitors card visible
2. Gradually increase zoom (Ctrl + Plus)
3. Observe: Button should remain visible/hidden consistently
4. Gradually decrease zoom (Ctrl + Minus)
5. Observe: Button should respond correctly to height changes

### Test 3: Dialog Functionality
1. At any zoom level, click "Show All" button
2. Verify dialog opens with all competitor details
3. Verify dialog content is scrollable
4. Close dialog and verify button still works

### Test 4: Data Updates
1. Refresh the page at different zoom levels
2. Verify button visibility updates correctly
3. Verify no console errors appear

## Expected Behavior
- ResizeObserver detects height changes caused by zoom
- Button appears when content > 450px
- Button disappears when content ≤ 450px
- Button functionality remains intact across all zoom levels
- No console errors or warnings

## Root Cause Fix
Changed from `window.addEventListener("resize")` to `ResizeObserver` API:
- ResizeObserver detects element size changes more reliably
- Handles zoom events that don't trigger window resize
- Properly cleans up observer on unmount
