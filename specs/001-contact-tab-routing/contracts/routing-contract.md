# Routing Contract: Company Page Contact Tab Routing Fix

**Date**: February 6, 2026  
**Component**: ContactTabularView handleTabChange function  
**Type**: Navigation Logic Modification

## Current Routing Behavior

### Context Recognition
```tsx
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/')) {
  // Skip navigation - stay in meeting/deal context
  return;
}
```

### Navigation Logic
```tsx
if (urlSlug && selectedContactId) {
  navigate(`/c/${selectedContactId}/${urlSlug}`);
}
```

## Target Routing Behavior

### Enhanced Context Recognition
```tsx
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/') || pathLower.startsWith('/a/')) {
  // Skip navigation - stay in meeting/deal/company context
  return;
}
```

## Routing Requirements

### Context Handling

**Meeting Context (`/m/:meetingId/...`)**:
- ✅ Skip navigation to standalone contact page
- ✅ Update content within meeting tab
- ✅ Maintain meeting URL structure

**Deal Context (`/d/:dealId/...`)**:
- ✅ Skip navigation to standalone contact page
- ✅ Update content within deal tab
- ✅ Maintain deal URL structure

**Company Context (`/a/:companyId/...`)** - **NEW**:
- ✅ Skip navigation to standalone contact page
- ✅ Update content within company tab
- ✅ Maintain company URL structure

**Standalone Contact Context (`/c/:contactId/...`)**:
- ✅ Allow navigation between sub-tabs
- ✅ Update URL to reflect sub-tab changes
- ✅ Maintain contact URL structure

### Navigation Rules

| Current Route | Contact Sub-tab Change | Expected Behavior |
|---------------|------------------------|-------------------|
| `/m/:meetingId` | Any sub-tab | Stay in meeting context |
| `/d/:dealId` | Any sub-tab | Stay in deal context |
| `/a/:companyId` | Any sub-tab | Stay in company context |
| `/c/:contactId` | Any sub-tab | Navigate to `/c/:contactId/:subtab` |

### URL Management

**Context-Preserving Routes**:
- Meeting: `/m/:meetingId` (unchanged)
- Deal: `/d/:dealId` (unchanged)  
- Company: `/a/:companyId` (unchanged)

**Navigation-Allowed Routes**:
- Contact: `/c/:contactId/:subtab` (existing behavior)

## Acceptance Criteria

1. **Company Context**: Sub-tab changes within company page tabs do not navigate away
2. **Existing Contexts**: Meeting and deal contexts continue to work as before
3. **Standalone Contacts**: Direct contact page navigation still works
4. **Browser Navigation**: Back/forward buttons work correctly in all contexts

## Testing Matrix

| Context | Initial Route | Sub-tab Change | Expected Result | Test Method |
|---------|---------------|----------------|-----------------|-------------|
| Company | `/a/:companyId` | Any sub-tab | Stay in company context | Visual inspection |
| Meeting | `/m/:meetingId` | Any sub-tab | Stay in meeting context | Visual inspection |
| Deal | `/d/:dealId` | Any sub-tab | Stay in deal context | Visual inspection |
| Contact | `/c/:contactId` | Any sub-tab | Navigate to sub-tab URL | URL verification |

## Implementation Notes

- **Single Point of Change**: Only the conditional check in `handleTabChange`
- **No Breaking Changes**: All existing behavior preserved
- **Consistent Pattern**: Follows established meeting/deal context pattern
- **Minimal Risk**: Simple boolean logic addition

## Edge Cases

- **Manual URL Entry**: Direct navigation to `/c/:contactId/:subtab` works normally
- **Page Refresh**: Context preserved on refresh
- **Multiple Tabs**: Each tab maintains independent context
