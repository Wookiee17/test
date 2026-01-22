# Feature: 008-add-company-contact-tooltips - Add Tooltips to Add Company/Contact Buttons

## Problem Statement
The "+" buttons in Companies and Contacts pages lack tooltips, making it unclear to users what these buttons do.

## Requirements
1. Add tooltip "Add Company" to the "+" button in Companies page (CompanyListSimple.tsx)
2. Add tooltip "Add Contact" to the "+" button in Contacts page (ContactListSimple.tsx)
3. Tooltips should appear on hover
4. Use consistent tooltip styling with existing tooltips in the application

## Current Implementation
- **Companies**: `CompanyListSimple.tsx` line 795-812 - "+" button without tooltip
- **Contacts**: `ContactListSimple.tsx` line 666-701 - "+" button without tooltip

Both buttons currently have no title attribute or tooltip component.

## Solution Approach
Add `title` attribute to both buttons with appropriate tooltip text:
- Companies: `title="Add Company"`
- Contacts: `title="Add Contact"`

## Files to Modify
1. `src/components/company/CompanyListSimple.tsx`
2. `src/components/contact/ContactListSimple.tsx`

## Success Criteria
- Tooltip appears on hover over "+" button in Companies page
- Tooltip appears on hover over "+" button in Contacts page
- Tooltip text is clear and descriptive
- No console errors
- Consistent with existing tooltip implementations
