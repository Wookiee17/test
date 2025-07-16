// Utility to manage caching for event API calls
// This ensures we only fetch online data once every 2 hours

const CACHE_KEY = 'lastEventsFetchTime';
const TWO_HOURS_MS = 12 * 60 * 60 * 1000; // 2 hours in milliseconds

/**
 * Determines if we should fetch events online based on the last fetch time
 * @returns {boolean} Whether to fetch online data
 */
export function shouldFetchEventsOnline(): boolean {
  const lastFetchTimeStr = localStorage.getItem(CACHE_KEY);
  
  if (!lastFetchTimeStr) {
    // No previous fetch time recorded, so fetch online
    return true;
  }
  
  const lastFetchTime = parseInt(lastFetchTimeStr, 10);
  const currentTime = Date.now();
  const timeSinceLastFetch = currentTime - lastFetchTime;
  
  // If it's been more than 2 hours since the last fetch, fetch online
  return timeSinceLastFetch >= TWO_HOURS_MS;
}

/**
 * Updates the last fetch time to the current time
 */
export function updateEventsFetchTime(): void {
  localStorage.setItem(CACHE_KEY, Date.now().toString());
}

/**
 * Gets the events API URL with the appropriate fetchOnline parameter
 * @returns {string} The API URL
 */
export function getEventsApiUrl(apiBaseUrl: string): string {
  const fetchOnline = shouldFetchEventsOnline();
  
  // If we're fetching online, update the timestamp
  if (fetchOnline) {
    updateEventsFetchTime();
  }
  
  return `${apiBaseUrl}/CD2B5156?fetchOnline=${fetchOnline}`;
}
