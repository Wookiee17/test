const DB_NAME = "saleslife";
const DB_VERSION = 4; // Increment version to trigger upgrade
const CONTACT_STORE = "contacts";
const COMPANY_STORE = "companies";
const KEY_PERSONNEL_STORE = "key_personnel";
const CONTACT_API_CACHE_STORE = "contact_api_cache"; // New store for API caching

// Cache expiry duration: 1 month in milliseconds
const CACHE_EXPIRY_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days

import {
  ContactApiResponse,
  PersonalityInsightsApiResponse,
  CompanyApiResponse,
  CompanyApiResponseSetB,
  CompanyApiResponseSetC,
  CompanyApiResponseSetD,
  CompanyApiResponseSetE,
  CompanyApiResponseSetF,
  KeyPersonnelResponse,
  PeopleYouKnowResponse,
  LinkedInPostsResponse,
} from "@/types";
import { LinkedInPost } from "@/types/linkedin";

interface ContactCache {
  contactData: ContactApiResponse;
  personalityData: PersonalityInsightsApiResponse;
  keyPersonnel: KeyPersonnelResponse;
  linkedInPosts: LinkedInPost[];
}

// Enhanced contact cache with expiry and API-specific data
interface ContactApiCache {
  contactApiData: ContactApiResponse | null; // /74683A13 API response
  personalityApiData: PersonalityInsightsApiResponse | null; // /391ECA2F API response
  keyPersonnelData: KeyPersonnelResponse | null;
  linkedInPostsData: LinkedInPost[] | null;
  timestamp: number;
  expiryDate: number; // 1 month from creation
}

interface DBContactApiCache {
  id: string;
  data: ContactApiCache;
  timestamp: number;
}

export interface YahooFinanceStockData {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    meta: {
      processedTime: string;
      currency: string;
      symbol: string;
      exchangeName: string;
      fullExchangeName: string;
      instrumentType: string;
      firstTradeDate: number;
      regularMarketTime: number;
      hasPrePostMarketData: boolean;
      gmtoffset: number;
      timezone: string;
      exchangeTimezoneName: string;
      regularMarketPrice: number;
      fiftyTwoWeekHigh: number;
      fiftyTwoWeekLow: number;
      regularMarketDayHigh: number;
      regularMarketDayLow: number;
      regularMarketVolume: number;
      longName: string;
      shortName: string;
      chartPreviousClose: number;
      previousClose: number;
      scale: number;
      priceHint: number;
      dataGranularity: string;
      range: string;
      version: string;
      status: number;
      copywrite: string;
    };
    body: {
      [timestamp: string]: {
        date: string;
        date_utc: number;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
      };
    };
  };
}

interface YahooFinanceNewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  guid: string;
}

export interface YahooFinanceNewsData {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    meta: {
      ticker: string | null;
      processedTime: string;
      version: string;
      status: number;
      copywrite: string;
    };
    body: YahooFinanceNewsItem[];
  };
}

interface CompanyCache {
  companyData: CompanyApiResponse;
  companyDataB: CompanyApiResponseSetB;
  companyDataC: CompanyApiResponseSetC;
  companyDataD: CompanyApiResponseSetD;
  companyDataE: CompanyApiResponseSetE;
  companyDataF: CompanyApiResponseSetF;
  keyPersonnel: KeyPersonnelResponse;
  peopleYouKnow: PeopleYouKnowResponse;
  stockGraphData?: YahooFinanceStockData; // Stock graph data from Yahoo Finance API
  tickerNewsData?: YahooFinanceNewsData; // Ticker news data from Yahoo Finance API
}

interface DBContact {
  id: string;
  data: ContactCache;
  timestamp: number;
}

interface DBCompany {
  id: string;
  data: CompanyCache;
  timestamp: number;
}

interface DBKeyPersonnel {
  id: string;
  data: KeyPersonnelResponse;
  timestamp: number;
}

export const saveContactPersonnel = async (
  id: string,
  data: KeyPersonnelResponse
): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([KEY_PERSONNEL_STORE], "readwrite");
    const store = transaction.objectStore(KEY_PERSONNEL_STORE);
    const request = store.put({
      id,
      data,
      timestamp: Date.now(),
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getContactPersonnel = async (
  id: string
): Promise<DBKeyPersonnel | null> => {
  try {
    console.log("checking contact from local storage");
    const db = await getDB();

    return new Promise((resolve, reject) => {
      try {
        const transaction = db.transaction([KEY_PERSONNEL_STORE], "readonly");
        const store = transaction.objectStore(KEY_PERSONNEL_STORE);
        const request = store.get(id);

        request.onerror = () => {
          reject(request.error);
        };
        request.onsuccess = () => resolve(request.result || null);
        console.log("contact personnel found in local storage");
      } catch (error) {
        reject(error);
      }
    });
  } catch (error) {
    console.error("Error in getContactPersonnel:", error);
    throw error;
  }
};

export const initDB = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("Error initializing IndexedDB:", request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      const db = request.result;
      resolve();
    };

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(CONTACT_STORE)) {
        const store = db.createObjectStore(CONTACT_STORE, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(COMPANY_STORE)) {
        const store = db.createObjectStore(COMPANY_STORE, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(KEY_PERSONNEL_STORE)) {
        const store = db.createObjectStore(KEY_PERSONNEL_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(CONTACT_API_CACHE_STORE)) {
        const store = db.createObjectStore(CONTACT_API_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }
    };
  });
};

export const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("Error getting IndexedDB:", request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      const db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create stores if they don't exist
      if (!db.objectStoreNames.contains(CONTACT_STORE)) {
        const store = db.createObjectStore(CONTACT_STORE, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(COMPANY_STORE)) {
        const store = db.createObjectStore(COMPANY_STORE, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(KEY_PERSONNEL_STORE)) {
        const store = db.createObjectStore(KEY_PERSONNEL_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(CONTACT_API_CACHE_STORE)) {
        const store = db.createObjectStore(CONTACT_API_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }
    };
  });
};

export const saveContact = async (
  id: string,
  data: ContactCache
): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONTACT_STORE], "readwrite");
    const store = transaction.objectStore(CONTACT_STORE);
    const request = store.put({
      id,
      data,
      timestamp: Date.now(),
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getContact = async (id: string): Promise<DBContact | null> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONTACT_STORE], "readonly");
    const store = transaction.objectStore(CONTACT_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || null);
  });
};

export const saveCompany = async (
  id: string,
  data: CompanyCache
): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([COMPANY_STORE], "readwrite");
    const store = transaction.objectStore(COMPANY_STORE);
    const request = store.put({
      id,
      data,
      timestamp: Date.now(),
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getCompany = async (id: string): Promise<DBCompany | null> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([COMPANY_STORE], "readonly");
    const store = transaction.objectStore(COMPANY_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || null);
  });
};

export const clearDB = async (): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [CONTACT_STORE, COMPANY_STORE, CONTACT_API_CACHE_STORE],
      "readwrite"
    );
    const contactStore = transaction.objectStore(CONTACT_STORE);
    const companyStore = transaction.objectStore(COMPANY_STORE);
    const contactApiCacheStore = transaction.objectStore(CONTACT_API_CACHE_STORE);

    const contactClearRequest = contactStore.clear();
    const companyClearRequest = companyStore.clear();
    const contactApiCacheClearRequest = contactApiCacheStore.clear();

    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => resolve();
  });
};

// New caching functions for contact API responses with 1-month expiry

/**
 * Check if cached data is still valid (not expired)
 */
const isCacheValid = (timestamp: number, expiryDate: number): boolean => {
  const now = Date.now();
  return now < expiryDate;
};

/**
 * Save contact API cache with 1-month expiry
 */
export const saveContactApiCache = async (
  contactId: string,
  contactApiData: ContactApiResponse | null = null,
  personalityApiData: PersonalityInsightsApiResponse | null = null,
  keyPersonnelData: KeyPersonnelResponse | null = null,
  linkedInPostsData: LinkedInPost[] | null = null
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const expiryDate = now + CACHE_EXPIRY_DURATION;

    // Get existing cache to merge with new data
    let existingCache: ContactApiCache | null = null;
    try {
      const existing = await getContactApiCache(contactId);
      if (existing && isCacheValid(existing.data.timestamp, existing.data.expiryDate)) {
        existingCache = existing.data;
      }
    } catch (error) {
      console.log('No existing cache found, creating new cache entry');
    }

    const cacheData: ContactApiCache = {
      contactApiData: contactApiData || existingCache?.contactApiData || null,
      personalityApiData: personalityApiData || existingCache?.personalityApiData || null,
      keyPersonnelData: keyPersonnelData || existingCache?.keyPersonnelData || null,
      linkedInPostsData: linkedInPostsData || existingCache?.linkedInPostsData || null,
      timestamp: now,
      expiryDate: expiryDate,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_API_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_API_CACHE_STORE);
      const request = store.put({
        id: contactId,
        data: cacheData,
        timestamp: now,
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log(`Contact API cache saved for ${contactId}, expires: ${new Date(expiryDate).toISOString()}`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error saving contact API cache:', error);
    throw error;
  }
};

/**
 * Get contact API cache if valid (not expired)
 */
export const getContactApiCache = async (contactId: string): Promise<DBContactApiCache | null> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_API_CACHE_STORE], "readonly");
      const store = transaction.objectStore(CONTACT_API_CACHE_STORE);
      const request = store.get(contactId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBContactApiCache | undefined;
        
        if (!result) {
          console.log(`No cache found for contact ${contactId}`);
          resolve(null);
          return;
        }

        // Check if cache is still valid
        if (!isCacheValid(result.data.timestamp, result.data.expiryDate)) {
          console.log(`Cache expired for contact ${contactId}, removing...`);
          // Remove expired cache
          const deleteTransaction = db.transaction([CONTACT_API_CACHE_STORE], "readwrite");
          const deleteStore = deleteTransaction.objectStore(CONTACT_API_CACHE_STORE);
          deleteStore.delete(contactId);
          resolve(null);
          return;
        }

        console.log(`Valid cache found for contact ${contactId}, expires: ${new Date(result.data.expiryDate).toISOString()}`);
        resolve(result);
      };
    });
  } catch (error) {
    console.error('Error getting contact API cache:', error);
    return null;
  }
};

/**
 * Clear expired cache entries (cleanup utility)
 */
export const clearExpiredContactApiCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_API_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_API_CACHE_STORE);
      const index = store.index("expiryDate");
      
      // Get all entries that have expired
      const range = IDBKeyRange.upperBound(now);
      const request = index.openCursor(range);
      
      let deletedCount = 0;
      
      request.onerror = () => reject(request.error);
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          deletedCount++;
          cursor.continue();
        } else {
          console.log(`Cleared ${deletedCount} expired contact API cache entries`);
          resolve();
        }
      };
    });
  } catch (error) {
    console.error('Error clearing expired contact API cache:', error);
    throw error;
  }
};
