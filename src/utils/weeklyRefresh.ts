/**
 * Utility functions for managing weekly refresh logic for specific APIs
 * This ensures that certain APIs are called with forceRefresh=true only once per week
 */

const WEEKLY_REFRESH_STORAGE_KEY = 'weeklyRefreshTracker';

interface WeeklyRefreshTracker {
  [apiEndpoint: string]: string; // Store the last refresh week as ISO string (YYYY-WW format)
}

/**
 * Get the current week as a string in YYYY-WW format (ISO week)
 */
function getCurrentWeekString(): string {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const pastDaysOfYear = (now.getTime() - startOfYear.getTime()) / 86400000;
  const weekNumber = Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${weekNumber.toString().padStart(2, '0')}`;
}

/**
 * Check if a specific API endpoint should use forceRefresh=true this week
 * Returns true if this is the first call this week, false otherwise
 */
export function shouldForceRefresh(apiEndpoint: string): boolean {
  try {
    const currentWeek = getCurrentWeekString();
    const storedData = localStorage.getItem(WEEKLY_REFRESH_STORAGE_KEY);
    
    let tracker: WeeklyRefreshTracker = {};
    if (storedData) {
      tracker = JSON.parse(storedData);
    }
    
    // Check if we've already refreshed this API this week
    const lastRefreshWeek = tracker[apiEndpoint];
    
    if (lastRefreshWeek === currentWeek) {
      // Already refreshed this week, use forceRefresh=false
      console.log(`[WeeklyRefresh] ${apiEndpoint}: Already refreshed this week (${currentWeek}), using forceRefresh=false`);
      return false;
    } else {
      // First refresh this week, use forceRefresh=true and update tracker
      tracker[apiEndpoint] = currentWeek;
      localStorage.setItem(WEEKLY_REFRESH_STORAGE_KEY, JSON.stringify(tracker));
      console.log(`[WeeklyRefresh] ${apiEndpoint}: First refresh this week (${currentWeek}), using forceRefresh=true`);
      return true;
    }
  } catch (error) {
    console.error(`[WeeklyRefresh] Error checking refresh status for ${apiEndpoint}:`, error);
    // On error, default to forceRefresh=false to be safe
    return false;
  }
}

/**
 * Manually mark an API as refreshed this week (useful for testing or manual resets)
 */
export function markAsRefreshedThisWeek(apiEndpoint: string): void {
  try {
    const currentWeek = getCurrentWeekString();
    const storedData = localStorage.getItem(WEEKLY_REFRESH_STORAGE_KEY);
    
    let tracker: WeeklyRefreshTracker = {};
    if (storedData) {
      tracker = JSON.parse(storedData);
    }
    
    tracker[apiEndpoint] = currentWeek;
    localStorage.setItem(WEEKLY_REFRESH_STORAGE_KEY, JSON.stringify(tracker));
    console.log(`[WeeklyRefresh] Manually marked ${apiEndpoint} as refreshed this week (${currentWeek})`);
  } catch (error) {
    console.error(`[WeeklyRefresh] Error marking ${apiEndpoint} as refreshed:`, error);
  }
}

/**
 * Get the refresh status for all tracked APIs (useful for debugging)
 */
export function getRefreshStatus(): WeeklyRefreshTracker {
  try {
    const storedData = localStorage.getItem(WEEKLY_REFRESH_STORAGE_KEY);
    return storedData ? JSON.parse(storedData) : {};
  } catch (error) {
    console.error('[WeeklyRefresh] Error getting refresh status:', error);
    return {};
  }
}

/**
 * Clear all refresh tracking data (useful for testing or manual reset)
 */
export function clearRefreshTracking(): void {
  try {
    localStorage.removeItem(WEEKLY_REFRESH_STORAGE_KEY);
    console.log('[WeeklyRefresh] Cleared all refresh tracking data');
  } catch (error) {
    console.error('[WeeklyRefresh] Error clearing refresh tracking:', error);
  }
}

/**
 * Legacy function name for backward compatibility
 * @deprecated Use markAsRefreshedThisWeek instead
 */
export function markAsRefreshedToday(apiEndpoint: string): void {
  markAsRefreshedThisWeek(apiEndpoint);
}
