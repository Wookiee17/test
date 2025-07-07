// Utility functions for local storage operations

const CACHE_PREFIX = 'saleslife_contact_';
const CACHE_EXPIRY_DAYS = 1; // Cache expiry in days

export interface CachedData<T> {
  data: T;
  timestamp: number;
}

// Get data from local storage with expiry check
export function getFromLocalStorage<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!item) return null;

    const parsed: CachedData<T> = JSON.parse(item);
    const now = new Date().getTime();
    
    // Check if cache is expired
    if (now - parsed.timestamp > CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }

    return parsed.data;
  } catch (error) {
    console.error('Error reading from local storage:', error);
    return null;
  }
}

// Save data to local storage
export function saveToLocalStorage<T>(key: string, data: T): void {
  try {
    const item: CachedData<T> = {
      data,
      timestamp: new Date().getTime()
    };
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(item));
  } catch (error) {
    console.error('Error saving to local storage:', error);
  }
}

// Generate a unique key for contact data
export function getContactStorageKey(contactId: string): string {
  return `contact_${contactId}`;
}
