# Quickstart: KB & Groups Bug Fixes

**Branch**: `001-kb-groups-bug-fixes`

## Setup

```bash
git checkout 001-kb-groups-bug-fixes
npm install
npm run dev
```

## Testing Each Bug Fix

### Bug 1: KB Auto-Save Typing

1. Navigate to **Knowledge Base** (`/knowledgebase`)
2. Select any group from the sidebar
3. Click the pencil icon on any question to expand the answer field
4. Type rapidly in the textarea
5. **Expected**: Text appears instantly with no lag or character loss
6. Stop typing and wait 1 second
7. **Expected**: Answer auto-saves (check Network tab for POST to `/C9D0E1F2/`)
8. Type again rapidly - no save requests should fire until you stop

### Bug 2: Groups Question Edit Toast

1. Navigate to **Groups** (`/groups`)
2. Select a group from the sidebar (click the group name, not the pencil icon)
3. Click the pencil icon on any question to enter edit mode
4. Modify the question text
5. Click **Save**
6. **Expected**: A "Question updated" toast notification appears
7. To test error: disconnect network, try editing again
8. **Expected**: A destructive "Failed to update question" toast appears

### Bug 3: Question Appears After Add

1. Navigate to **Groups** (`/groups`)
2. Select a group
3. Click **Add Question** in the header
4. Enter a question text and hint
5. Click **Add**
6. **Expected**: The new question appears in the list immediately
7. **Expected**: The sidebar shows the updated question count
8. Add another question without refreshing
9. **Expected**: Both new questions are visible

### Bug 4: Groups URL Persistence on Refresh

1. Navigate to **Groups** (`/groups`)
2. Select a group from the sidebar
3. **Expected**: URL updates to include `?groupId=<uuid>`
4. Press F5 to refresh the browser
5. **Expected**: The same group is re-selected with its detail panel visible
6. Copy the URL and open in a new tab
7. **Expected**: The group is auto-selected
8. Manually edit the URL to use a non-existent groupId
9. **Expected**: No group selected, default "Select a group" state shown
