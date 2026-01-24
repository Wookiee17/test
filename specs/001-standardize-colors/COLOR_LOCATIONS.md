# Hardcoded Color Locations Found

## Summary
- **Total files with hardcoded colors**: 106
- **Total color instances**: 323+
- **Priority**: Replace all with COLORS constants from @/lib/colors

## High Priority Files (Core Status Colors)

### 1. MeetingDetail.tsx (15 matches)
- Lines with bg-green-100, bg-red-100, bg-amber-100
- Lines with text-green-800, text-red-800, text-amber-800
- Sentiment analysis colors (positive/negative)
- Answer found/not found badges

### 2. DealView.tsx (11 matches)
- Deal status colors
- Priority indicators
- Status badges

### 3. ContactListSimple.tsx (11 matches) ✅ PARTIALLY FIXED
- Stage filter colors (green, yellow, red)
- Outreach priority colors

### 4. FilesSidebar.tsx (6 matches)
- File status badges (ready, processing, uploading, failed, pending)
- Uses getStatusBadgeStyle function with hardcoded colors

### 5. ContactBasicInfoCard.tsx (3 matches) ✅ PARTIALLY FIXED
- Weather icon colors
- Outreach priority indicator

## Medium Priority Files

### 6. CompanyInsightsTab.tsx (7 matches)
- Status indicators
- Role colors

### 7. CompanyInsightsModal.tsx (7 matches)
- Status colors
- Insights visualization

### 8. VisualOrgChart.tsx (7 matches)
- Role-based colors
- Status indicators

### 9. roleUtils.ts (7 matches)
- Role color mappings
- Status colors

### 10. CustomerDetailView.tsx (6 matches)
- User status colors
- Activity indicators

## Additional Files (3+ matches each)

- AskVivi.tsx (3 matches)
- DealHeader.tsx (3 matches)
- FilesPageView.tsx (3 matches)
- IntegrationCard.tsx (3 matches)
- MeetingDetailsPopup.tsx (3 matches)
- MyIntegrationCard.tsx (3 matches)
- ContactsPerStageCard.tsx (3 matches)

## Files with 1-2 matches

- BattleCardTemplateView.tsx (2 matches) - Active/Inactive status
- OrgChartCard.tsx (2 matches)
- PersonCard.tsx (2 matches)
- UserDetailView.tsx (1 match) - User status
- UserList.tsx (1 match)
- RoleDetailView.tsx (2 matches)
- MyIntegrationDetail.tsx (2 matches)
- SoundBiteDetailView.tsx (1 match)
- And 20+ other component files

## Color Patterns to Replace

### Status Colors
- `#10B981` → `COLORS.STATUS.SUCCESS`
- `#F59E0B` → `COLORS.STATUS.WARNING`
- `#EF4444` → `COLORS.STATUS.ERROR`

### Tailwind Classes
- `bg-green-100` → Use `getStatusBadgeClasses('success')`
- `bg-red-100` → Use `getStatusBadgeClasses('error')`
- `bg-amber-100` → Use `getStatusBadgeClasses('warning')`
- `bg-blue-100` → Use `getStatusBadgeClasses('info')`

### Text Colors
- `text-green-800` → Part of badge classes
- `text-red-800` → Part of badge classes
- `text-amber-800` → Part of badge classes

### Weather Colors
- `text-yellow-400` → `WEATHER_COLORS.SUNNY`
- `text-indigo-300` → `WEATHER_COLORS.NIGHT`
- `text-blue-300` → `WEATHER_COLORS.RAINY`
- `text-cyan-200` → `WEATHER_COLORS.SNOWY`

## Implementation Strategy

1. ✅ Create centralized colors.ts file
2. ✅ Update ContactListSimple.tsx (import + function replacement)
3. ✅ Update ContactBasicInfoCard.tsx (import + function replacement)
4. Replace FilesSidebar.tsx (getStatusBadgeStyle function)
5. Replace MeetingDetail.tsx (sentiment and status colors)
6. Replace DealView.tsx (deal status colors)
7. Replace remaining files systematically
8. Verify no visual changes
9. Run tests and build
