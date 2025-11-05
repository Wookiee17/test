# Data Model: OrgChart UI Update

## Entity Definitions

### OrgChart View State
**Purpose**: Represents the current state of the org chart interface and user interactions

**Attributes**:
- `viewMode`: ViewMode ('visual' | 'hierarchy' | 'grid') - Current display mode
- `zoomLevel`: number - Current zoom percentage (0.1 to 2.0)
- `panPosition`: { x: number, y: number } - Current pan offset
- `isFullScreen`: boolean - Whether chart is in fullscreen mode
- `selectedFilters`: {
  roles: BuyerRole[],
  personas: PersonaType[],
  groups: string[],
  showAlumni: boolean,
  showMatchedOnly: boolean
} - Active filter state

**Relationships**:
- References `OrgChartPosition[]` for data display
- Managed by `OrgChart` component state
- Persisted in component state (not stored)

**Validation Rules**:
- `zoomLevel` must be between 0.1 and 2.0
- `viewMode` must be one of the defined ViewMode values
- `selectedFilters` arrays cannot contain invalid enum values

### Toolbar Configuration
**Purpose**: Defines which controls are visible in the toolbar vs hidden in "more" menu

**Attributes**:
- `visibleElements`: string[] - Array of element IDs shown in main toolbar
- `moreElements`: string[] - Array of element IDs in "more" dropdown
- `elementOrder`: string[] - Order of elements in toolbar

**Relationships**:
- Static configuration, not stored in database
- Used by `OrgChart` component for rendering

**Validation Rules**:
- All elements in `visibleElements` must exist in component
- No overlap between `visibleElements` and `moreElements`
- `elementOrder` must contain all elements from both arrays

## State Transitions

### View Mode Transitions
- **From**: Any mode
- **To**: Any other mode (visual ↔ hierarchy ↔ grid)
- **Trigger**: User clicks chart views dropdown option
- **Effects**: 
  - Updates `viewMode` in state
  - Re-renders chart with new layout
  - Maintains zoom/pan position when possible

### Full Screen Transitions
- **From**: Windowed mode
- **To**: Full screen mode
- **Trigger**: Component mounts (default) or user clicks exit button
- **Effects**:
  - Sets `isFullScreen = true`
  - Adjusts container dimensions
  - Shows exit button overlay

### Zoom Level Transitions
- **From**: Any zoom level
- **To**: Calculated optimal zoom (2-3 levels visible)
- **Trigger**: Component mounts or data loads
- **Effects**:
  - Calculates zoom based on `maxTreeDepth` and `screenDimensions`
  - Applies zoom transformation
  - Centers chart content

## Data Flow

### Initial Load Flow
1. Component mounts with `isFullScreen = true` (default)
2. Load org data from existing APIs
3. Calculate initial zoom: `zoom = min(1.0, screenWidth / (maxDepth * 200 + 100))`
4. Render toolbar with consolidated layout
5. Display chart in full screen with calculated zoom

### User Interaction Flow
1. User clicks "chart views" dropdown
2. Updates `viewMode` state
3. Re-renders chart component with new view mode
4. Maintains filter state across view changes

### Filter Application Flow
1. User adjusts filters via "more" dropdown
2. Updates filter state
3. Triggers data re-filtering
4. Updates chart display with filtered data
5. Updates filter indicators
