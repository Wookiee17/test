# Quickstart: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08

---

## Overview

The Audit Log Panel is a right-side `Sheet` accessible from AppHeader for Admin and Customer Admin roles. It shows paginated log entries with infinite scroll, server-side filters, and client-side search.

---

## How to Open the Panel

1. Log in as **Admin** or **Customer Admin**
2. Look for the audit log icon in the **AppHeader** (top navigation bar)
3. Click the icon — the panel slides in from the right

> Non-admin users will not see the icon.

---

## Searching

Type in the search box at the top of the panel. Results filter instantly across:
- Log message text
- Feature name / entity type
- Action
- User name

Clear the search by clicking the **X** button inside the search input.

---

## Filtering

Click the **Filters** button (slider icon) to open the filter panel.

| Filter | Options |
|--------|---------|
| Entity Type | Contact, Company, Deal, Meeting, Content Manager |
| Action | Create, Update, Delete, Upload |
| User | Dropdown populated from the users API |
| Date Range | From date + To date |

- **Selected** filters are highlighted in `#444791` purple
- Active filters appear as **chips** below the search bar with individual **×** buttons
- Click **Clear all** to reset all filters at once

---

## Infinite Scroll

Scroll to the bottom of the entries list — the next page loads automatically. A spinner indicates loading. When all entries are loaded, "All entries loaded" is shown.

---

## Print

Click the **printer icon** in the panel header to open the browser print dialog.

---

## Test Scenarios

### Scenario 1 — Basic Load
1. Open panel as Admin
2. Verify entries load (badge + action + logText + user + date)
3. Scroll to bottom — verify next page appends

### Scenario 2 — Filter by Entity Type
1. Open Filters → click "Contact"
2. Verify button highlights purple
3. Verify API called with `?entityType=Contact`
4. Verify chip "Contact" appears below search bar

### Scenario 3 — Combined Filters
1. Select "Contact" entity + "Create" action + set date range
2. Verify API called with all three params
3. Verify three chips shown
4. Click "Clear all" → verify chips disappear + API refetches without filters

### Scenario 4 — Search
1. Load entries
2. Type a user's name in search
3. Verify entries filtered without network call
4. Clear search → verify all entries shown again

### Scenario 5 — Role Gate
1. Log in as a non-admin user
2. Verify audit log icon is not present in AppHeader

### Scenario 6 — Route Change
1. Open panel
2. Navigate to a different page
3. Verify panel auto-closes

---

## File Locations

| File | Purpose |
|------|---------|
| `src/components/auditLog/AuditLogPanel.tsx` | Main panel component |
| `src/components/auditLog/hooks/useAuditLog.ts` | Paginated data hook |
| `src/components/auditLog/hooks/useAuditLogUsers.ts` | User list hook |
| `src/components/AppHeader.tsx` | Entry point icon (admin-gated) |
| `src/hooks/useCurrentUserRole.ts` | Role detection |
