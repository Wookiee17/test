/**
 * Utility functions for managing daily refresh logic for specific APIs
 * This ensures that certain APIs are called with forceRefresh=true only once per day
 */

const DAILY_REFRESH_STORAGE_KEY = 'dailyRefreshTracker';

interface DailyRefreshTracker {
  [apiEndpoint: string]: string; // Store the last refresh date as ISO string
}

/**
 * Get the current date as a string in YYYY-MM-DD format
 */
function getCurrentDateString(): string {
  const now = new Date();
  return now.toISOString().split('T')[0]; // Get just the date part (YYYY-MM-DD)
}

/**
 * Check if a specific API endpoint should use forceRefresh=true today
 * Returns true if this is the first call today, false otherwise
 */
export function shouldForceRefresh(apiEndpoint: string): boolean {
  try {
    const currentDate = getCurrentDateString();
    const storedData = localStorage.getItem(DAILY_REFRESH_STORAGE_KEY);
    
    let tracker: DailyRefreshTracker = {};
    if (storedData) {
      tracker = JSON.parse(storedData);
    }
    
    // Check if we've already refreshed this API today
    const lastRefreshDate = tracker[apiEndpoint];
    
    if (lastRefreshDate === currentDate) {
      // Already refreshed today, use forceRefresh=false
      console.log(`[DailyRefresh] ${apiEndpoint}: Already refreshed today (${currentDate}), using forceRefresh=false`);
      return false;
    } else {
      // First refresh today, use forceRefresh=true and update tracker
      tracker[apiEndpoint] = currentDate;
      localStorage.setItem(DAILY_REFRESH_STORAGE_KEY, JSON.stringify(tracker));
      console.log(`[DailyRefresh] ${apiEndpoint}: First refresh today (${currentDate}), using forceRefresh=true`);
      return true;
    }
  } catch (error) {
    console.error(`[DailyRefresh] Error checking refresh status for ${apiEndpoint}:`, error);
    // On error, default to forceRefresh=false to be safe
    return false;
  }
}

/**
 * Manually mark an API as refreshed today (useful for testing or manual resets)
 */
export function markAsRefreshedToday(apiEndpoint: string): void {
  try {
    const currentDate = getCurrentDateString();
    const storedData = localStorage.getItem(DAILY_REFRESH_STORAGE_KEY);
    
    let tracker: DailyRefreshTracker = {};
    if (storedData) {
      tracker = JSON.parse(storedData);
    }
    
    tracker[apiEndpoint] = currentDate;
    localStorage.setItem(DAILY_REFRESH_STORAGE_KEY, JSON.stringify(tracker));
    console.log(`[DailyRefresh] Manually marked ${apiEndpoint} as refreshed today (${currentDate})`);
  } catch (error) {
    console.error(`[DailyRefresh] Error marking ${apiEndpoint} as refreshed:`, error);
  }
}

/**
 * Get the refresh status for all tracked APIs (useful for debugging)
 */
export function getRefreshStatus(): DailyRefreshTracker {
  try {
    const storedData = localStorage.getItem(DAILY_REFRESH_STORAGE_KEY);
    return storedData ? JSON.parse(storedData) : {};
  } catch (error) {
    console.error('[DailyRefresh] Error getting refresh status:', error);
    return {};
  }
}

/**
 * Clear all refresh tracking data (useful for testing or manual reset)
 */
export function clearRefreshTracking(): void {
  try {
    localStorage.removeItem(DAILY_REFRESH_STORAGE_KEY);
    console.log('[DailyRefresh] Cleared all refresh tracking data');
  } catch (error) {
    console.error('[DailyRefresh] Error clearing refresh tracking:', error);
  }
}
