# Quick Start: OrgChart UI Update

## Overview
The OrgChart component in CompanyTabularView has been updated with a streamlined interface, default full-screen mode, and improved interaction controls.

## What's New

### 1. Streamlined Toolbar
The toolbar now shows only 3 essential elements by default:
- **Search Bar**: Find people by name or job title
- **Org Chart Dropdown**: Switch between Default/My org chart views
- **Chart Views Dropdown**: Select Visual, Team Grid, or Hierarchy Tree views

### 2. "More" Options Menu
Additional controls are accessible via the "More" button:
- Group filters
- Alumni toggle
- Matched contacts only toggle
- Buyer roles filter
- Personas filter
- Clear filters (when active)

### 3. Updated View Mode Icons
- **Team Grid**: Now uses a 4-grid icon (Grid3x3)
- **Hierarchy Tree**: Now uses a step icon (Workflow)
- **Visual Org Chart**: Keeps the network icon (Network)

### 4. Default Full-Screen Mode
Org charts now open in full-screen mode by default for better visibility.

### 5. Improved Zoom & Navigation
- Automatic zoom calculation to show 2-3 organizational levels
- Reduced sensitivity for more precise control
- Better handling of small organizations

## Using the Updated Interface

### Basic Navigation
1. **View Modes**: Click the "Chart Views" dropdown to switch between Visual, Team Grid, and Hierarchy Tree
2. **Search**: Use the search bar to find specific people
3. **Filters**: Click "More" to access advanced filtering options
4. **Full Screen**: Charts open in full screen by default; use the exit button to return to normal view

### Advanced Features
1. **Org Chart Types**: Use the org chart dropdown to switch between Default and My org chart views
2. **Filtering**: Access role, persona, and group filters through the "More" menu
3. **Alumni Management**: Toggle alumni visibility via the "More" menu
4. **Contact Matching**: Filter to show only matched contacts using the "More" menu

## Keyboard Shortcuts
- **ESC**: Exit full-screen mode (when available)
- **Ctrl+F**: Focus search bar

## Troubleshooting

### Chart Not Loading
- Check network connection
- Verify company domain is valid
- Try refreshing the page

### Filters Not Working
- Ensure you're using the "More" menu for advanced filters
- Check that filters are properly applied
- Try clearing all filters

### Performance Issues
- Large organizations may take longer to load
- Use search to narrow down results
- Consider switching to Team Grid view for better performance

## API Integration
All existing API integrations are preserved:
- Organization data loading
- Contact creation
- Person management
- Alumni status updates

No changes to API contracts or data formats.

## Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Support
If you encounter issues with the new interface:
1. Try clearing browser cache
2. Check browser console for errors
3. Verify you're using a supported browser version
4. Contact support with specific error messages
