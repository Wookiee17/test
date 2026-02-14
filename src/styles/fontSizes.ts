/**
 * Centralized Font Size Definitions
 * 
 * This file defines all font sizes used throughout the SalesLife application.
 * All components should reference these values instead of using hardcoded sizes.
 * 
 * Standardization Rules:
 * - Headings (h1-h6, card titles, section headers): 14px
 * - Body text (paragraphs, descriptions, labels): 12px
 * - Chart text (Recharts labels, tooltips): 10-11px
 * - Captions (metadata, timestamps, hints): 10px
 */

export const FONT_SIZES = {
  // Heading Sizes (14px standard)
  h1: '14px',
  h2: '14px',
  h3: '14px',
  h4: '14px',
  h5: '14px',
  h6: '14px',
  heading: '14px',
  title: '14px',
  sectionTitle: '14px',
  cardTitle: '14px',
  
  // Body Text Sizes (12px standard)
  body: '12px',
  bodyText: '12px',
  paragraph: '12px',
  description: '12px',
  label: '12px',
  subtitle: '12px',
  
  // Chart & Data Visualization (10-11px)
  chartLabel: '11px',
  chartTick: '11px',
  chartTooltip: '10px',
  chartLegend: '11px',
  
  // Captions & Metadata (10px)
  caption: '10px',
  metadata: '10px',
  timestamp: '10px',
  hint: '10px',
  small: '10px',
  
  // Legacy Tailwind Mappings (for reference during migration)
  // text-xs = 12px (0.75rem) → use caption/small
  // text-sm = 14px (0.875rem) → use body
  // text-base = 16px (1rem) → use heading
  // text-lg = 18px (1.125rem) → use h1
  // text-xl = 20px (1.25rem) → use h1 with weight
  // text-2xl = 24px (1.5rem) → use h1 with weight
} as const;

/**
 * Tailwind Text Classes Migration Map
 * 
 * Current Tailwind mappings and their replacements:
 * - text-xs (12px) → Use caption or small
 * - text-sm (14px) → Use body or label
 * - text-base (16px) → Use heading or title
 * - text-lg (18px) → Use h1 (requires font-weight adjustment)
 * - text-xl (20px) → Use h1 with bold
 * - text-2xl (24px) → Use h1 with bold
 * 
 * Note: Tailwind's text-* classes use rem units:
 * - text-xs = 0.75rem = 12px
 * - text-sm = 0.875rem = 14px
 * - text-base = 1rem = 16px
 * - text-lg = 1.125rem = 18px
 * - text-xl = 1.25rem = 20px
 * - text-2xl = 1.5rem = 24px
 */

export const TAILWIND_MIGRATION = {
  'text-xs': { newSize: FONT_SIZES.caption, note: 'Use caption or small' },
  'text-sm': { newSize: FONT_SIZES.body, note: 'Use body or label' },
  'text-base': { newSize: FONT_SIZES.heading, note: 'Use heading or title' },
  'text-lg': { newSize: FONT_SIZES.h1, note: 'Use h1 (may need font-weight)' },
  'text-xl': { newSize: FONT_SIZES.h1, note: 'Use h1 with bold' },
  'text-2xl': { newSize: FONT_SIZES.h1, note: 'Use h1 with bold' },
} as const;

/**
 * CSS Class Helpers for Font Sizes
 * Use these in your components for consistent styling
 */
export const fontSizeClasses = {
  heading: 'text-[14px] font-semibold',
  body: 'text-[12px]',
  caption: 'text-[10px]',
  chartLabel: 'text-[11px]',
} as const;

/**
 * Inline Style Objects for React Components
 * Use these when you need inline styles instead of classes
 */
export const fontSizeStyles = {
  heading: { fontSize: FONT_SIZES.heading, fontWeight: 600 },
  body: { fontSize: FONT_SIZES.body },
  caption: { fontSize: FONT_SIZES.caption },
  chartLabel: { fontSize: FONT_SIZES.chartLabel },
  chartTooltip: { fontSize: FONT_SIZES.chartTooltip, fontWeight: 600 },
  chartLegend: { fontSize: FONT_SIZES.chartLegend },
} as const;
