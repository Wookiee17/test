# Font Size Standardization Audit & Implementation

## Overview
Comprehensive audit and standardization of font sizes across the entire SalesLife application. Current state shows inconsistent font sizing with headings at 16px and body text at 14px. Target state: headings at 14px, body text at 12px.

## Feature Description
Audit the entire codebase to identify all font size declarations and create a centralized, standardized font size system where:
- **Headings**: 14px (currently 16px)
- **Body/Subtitle Text**: 12px (currently 14px)
- **Chart/Small Text**: 10-11px (maintain for charts)
- **Captions/Metadata**: 10px or smaller

## User Scenarios & Testing

### Scenario 1: Visual Consistency Audit
- Audit all components for font size declarations
- Identify all instances of 16px headings and 14px body text
- Document locations and context
- Create centralized font size definitions

### Scenario 2: Implementation Verification
- Apply new font sizes across all components
- Verify visual consistency
- Ensure no breaking changes to layout
- Test responsive behavior

## Functional Requirements

1. **Complete Codebase Audit**
   - Scan all TSX/CSS files for font-size declarations
   - Identify Tailwind text-* classes usage
   - Document inline fontSize styles
   - Catalog all current font sizes in use

2. **Centralized Font Size System**
   - Create single source of truth for font sizes
   - Define semantic naming (heading, body, caption, etc.)
   - Support responsive variations if needed

3. **Change Documentation**
   - List all files requiring modifications
   - Specify exact changes needed per file
   - Group changes by component/feature area

4. **Standardization Rules**
   - Headings: 14px (h1-h6, card titles, section headers)
   - Body text: 12px (paragraphs, descriptions, labels)
   - Chart text: 10-11px (maintain current)
   - Captions: 10px (metadata, timestamps, hints)

## Success Criteria

1. **Audit Completeness**: 100% of font size declarations identified and documented
2. **Centralization**: Single file contains all font size definitions
3. **Change List**: Comprehensive list of all locations needing changes
4. **Consistency**: All headings standardized to 14px, body text to 12px
5. **Documentation**: Clear before/after specifications for each change

## Key Entities

- **Font Size Definitions**: Centralized configuration
- **Component Files**: TSX files using font sizes
- **CSS Files**: Global and component-level styles
- **Tailwind Classes**: Text sizing utilities
- **Inline Styles**: Direct fontSize properties

## Assumptions

1. Chart components (Recharts) can maintain 10-11px for readability
2. Responsive text sizing not required at this stage
3. All font sizes are in pixels (px)
4. Fluent UI components follow their own sizing rules
5. No custom font stacks need modification
