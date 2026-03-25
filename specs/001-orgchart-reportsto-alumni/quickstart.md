# Quickstart: Org Chart — Filter Alumni from "Reports To"

**Feature**: 001-orgchart-reportsto-alumni

## Manual Validation Scenarios

### Prerequisites
- Navigate to a company page with an org chart that has at least one alumni contact
- Ensure the org chart has multiple hierarchy levels (at least 2)
- Have contacts available in the sidebar panel for drag-and-drop testing

### Scenario 1: Add Person — Alumni Excluded from Dropdown
1. Open the default org chart view
2. Click "Add Person" to open the modal
3. Click the "Reports To" dropdown
4. **Expected**: No alumni contacts appear in the list
5. **Verify**: All non-alumni contacts are present and selectable

### Scenario 2: Edit Person — Alumni Excluded from Dropdown
1. Click on a non-alumni person in the org chart
2. Click "Edit" to open the edit modal
3. Click the "Reports To" dropdown
4. **Expected**: No alumni contacts appear in the list
5. **Verify**: The person's current manager is pre-selected (if non-alumni)

### Scenario 3: Edit Person — Current Manager is Alumni (Reset)
1. Find a person whose current manager is an alumni (or set one up)
2. Open the edit modal for that person
3. **Expected**: The "Reports To" field is reset to empty/top-level (not showing the alumni manager)
4. **Verify**: The user can select a new non-alumni manager

### Scenario 4: Drag-and-Drop onto Alumni Node
1. Toggle "Show Alumni" on in the org chart
2. Drag a contact from the sidebar panel
3. Drop it onto an alumni node
4. **Expected**: The confirmation dialog shows no target (same as dropping on empty space)
5. **Verify**: The dialog says "Add to org chart?" without mentioning the alumni node name

### Scenario 5: Drag-and-Drop onto Non-Alumni Node (Regression)
1. Drag a contact from the sidebar panel
2. Drop it onto a non-alumni node at any level
3. **Expected**: The confirmation dialog shows the correct target node name
4. **Verify**: "Add [contact] under [node name] to the org chart?"

### Scenario 6: My Org Chart — Same Behavior
1. Switch to "My org chart" view
2. Repeat Scenarios 1-2
3. **Expected**: Alumni filtering applies identically in this view

### Scenario 7: isAlumniPending Not Filtered
1. If an org chart has contacts with `isAlumniPending: true` but `isAlumni: false`
2. Open Add/Edit modal "Reports To" dropdown
3. **Expected**: The pending-alumni contact IS visible and selectable (not filtered)
