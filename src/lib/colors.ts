/**
 * Centralized Color Constants
 * 
 * This file defines all semantic colors used throughout the application.
 * Colors are based on Fluent UI and Tailwind CSS palettes.
 * 
 * Usage:
 * import { COLORS } from '@/lib/colors';
 * 
 * // Use semantic color names
 * style={{ backgroundColor: COLORS.STATUS.SUCCESS }}
 * className={`text-[${COLORS.STATUS.SUCCESS}]`}
 */

/**
 * Status Colors - Used for outreach priority, file status, user status, etc.
 */
export const STATUS_COLORS = {
  // Success/Active states (Green)
  SUCCESS: '#10B981',      // Emerald-500 - Future/upcoming dates, active status
  SUCCESS_LIGHT: '#D1FAE5', // Emerald-100 - Light background for success badges
  SUCCESS_DARK: '#047857',  // Emerald-700 - Dark text for success badges

  // Warning/Pending states (Amber/Yellow)
  WARNING: '#F59E0B',       // Amber-500 - Today/current date, pending status
  WARNING_LIGHT: '#FEF3C7', // Amber-100 - Light background for warning badges
  WARNING_DARK: '#B45309',  // Amber-700 - Dark text for warning badges

  // Error/Overdue states (Red)
  ERROR: '#EF4444',         // Red-500 - Past dates, inactive/failed status
  ERROR_LIGHT: '#FEE2E2',   // Red-100 - Light background for error badges
  ERROR_DARK: '#991B1B',    // Red-700 - Dark text for error badges

  // Info states (Blue)
  INFO: '#3B82F6',          // Blue-500 - Informational status
  INFO_LIGHT: '#DBEAFE',    // Blue-100 - Light background for info badges
  INFO_DARK: '#1E40AF',     // Blue-700 - Dark text for info badges

  // Neutral/Inactive state (Grey) — SAL-597 grey contact stage (parked / not-interested).
  // Only the base tone is needed; green/yellow/red reuse SUCCESS/WARNING/ERROR above.
  NEUTRAL: '#9CA3AF',       // Gray-400 - Inactive/parked status
};

/**
 * Weather Icon Colors - Used for weather condition indicators
 */
export const WEATHER_COLORS = {
  SUNNY: '#FBBF24',         // Amber-400 - Clear day/sunny
  NIGHT: '#A78BFA',         // Violet-300 - Clear night
  PARTLY_CLOUDY_DAY: '#FCD34D', // Yellow-300 - Partly cloudy day
  PARTLY_CLOUDY_NIGHT: '#A78BFA', // Violet-300 - Partly cloudy night
  CLOUDY: '#CBD5E1',        // Slate-300 - Cloudy
  RAINY: '#93C5FD',         // Blue-300 - Rain/drizzle
  THUNDERSTORM: '#FCD34D',  // Yellow-300 - Thunderstorm
  SNOWY: '#06B6D4',         // Cyan-500 - Snow
  FOGGY: '#CBD5E1',         // Slate-300 - Fog/mist
};

/**
 * Semantic Color Mappings
 * Use these for consistent semantic meaning across the app
 */
export const COLORS = {
  STATUS: STATUS_COLORS,
  WEATHER: WEATHER_COLORS,

  // Contact stage colours (SAL-597) — green/yellow/red active stages + grey (inactive/parked)
  STAGE: {
    green: STATUS_COLORS.SUCCESS,   // Active
    yellow: STATUS_COLORS.WARNING,  // Warm
    red: STATUS_COLORS.ERROR,       // Cold
    grey: STATUS_COLORS.NEUTRAL,    // Inactive / not-interested
  },

  // Outreach priority colors (legacy mapping for compatibility)
  OUTREACH: {
    future: STATUS_COLORS.SUCCESS,      // Green - Due date in future
    today: STATUS_COLORS.WARNING,       // Yellow - Due date is today
    overdue: STATUS_COLORS.ERROR,       // Red - Due date in past
    // Legacy uppercase keys for backward compatibility
    FUTURE: STATUS_COLORS.SUCCESS,
    TODAY: STATUS_COLORS.WARNING,
    OVERDUE: STATUS_COLORS.ERROR,
  },

  // File/Upload status colors
  FILE_STATUS: {
    READY: STATUS_COLORS.SUCCESS,
    PROCESSING: STATUS_COLORS.INFO,
    UPLOADING: STATUS_COLORS.WARNING,
    FAILED: STATUS_COLORS.ERROR,
    PENDING: STATUS_COLORS.WARNING,
  },

  // User/Entity status colors
  ENTITY_STATUS: {
    ACTIVE: STATUS_COLORS.SUCCESS,
    INACTIVE: STATUS_COLORS.ERROR,
  },
};

/**
 * Helper function to get Tailwind classes for status colors
 * Useful when you need both background and text colors together
 */
export const getStatusBadgeClasses = (status: 'success' | 'warning' | 'error' | 'info'): string => {
  const classMap = {
    success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    error: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  };
  return classMap[status];
};

/**
 * Helper function to get status type from outreach cooldown date
 */
export const getOutreachStatus = (outreachCooldown?: string): 'future' | 'today' | 'overdue' | null => {
  if (!outreachCooldown) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cooldownDate = new Date(outreachCooldown);
  cooldownDate.setHours(0, 0, 0, 0);

  const diffTime = cooldownDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    return 'future';
  } else if (diffDays === 0) {
    return 'today';
  } else {
    return 'overdue';
  }
};

/**
 * Helper function to get color from outreach cooldown date
 */
export const getOutreachPriorityColor = (outreachCooldown?: string): string | null => {
  const status = getOutreachStatus(outreachCooldown);
  if (!status) return null;
  return COLORS.OUTREACH[status];
};
