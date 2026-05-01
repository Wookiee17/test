const DB_NAME = "saleslife";
const DB_VERSION = 14; // Increment version to trigger upgrade — must exceed any existing browser DB version
const CONTACT_STORE = "contacts";
const COMPANY_STORE = "companies";
const KEY_PERSONNEL_STORE = "key_personnel";
const CONTACT_API_CACHE_STORE = "contact_api_cache"; // New store for API caching
const CONTACT_LIST_CACHE_STORE = "contact_list_cache"; // New store for contact list pagination caching
const COMPANY_LIST_CACHE_STORE = "company_list_cache"; // New store for company list pagination caching
const EMAIL_TEMPLATES_CACHE_STORE = "email_templates_cache";
const EMAIL_TEMPLATE_TYPES_CACHE_STORE = "email_template_types_cache";
const CONTACT_CARD_CACHE_STORE = "contact_card_cache"; // Per-card API data cache
const DEAL_CACHE_STORE = "deal_cache"; // Per-section deal page cache
const MEETING_CACHE_STORE = "meeting_cache"; // Per-section meeting page cache
const SIDEBAR_CACHE_STORE = "sidebar_cache"; // Sidebar menu items cache
const AGENDA_CACHE_STORE = "agenda_cache"; // Daily agenda cache (stale-while-revalidate)

// LRU eviction limits per store
const DEAL_CACHE_MAX = 200;
const MEETING_CACHE_MAX = 200;
const CONTACT_LIST_CACHE_MAX = 50;
const COMPANY_LIST_CACHE_MAX = 50;
const CONTACT_CARD_CACHE_MAX = 500;
const SIDEBAR_CACHE_MAX = 5;

// Cache expiry duration: 1 month in milliseconds
const CACHE_EXPIRY_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days
// Contact list cache expiry: 1 hour in milliseconds
const CONTACT_LIST_CACHE_EXPIRY = 60 * 60 * 1000; // 1 hour
// Company list cache expiry: 1 hour in milliseconds
const COMPANY_LIST_CACHE_EXPIRY = 60 * 60 * 1000; // 1 hour

// Email templates cache expiry: 30 minutes
const EMAIL_TEMPLATES_CACHE_EXPIRY = 30 * 60 * 1000; // 30 minutes

// Per-card cache TTLs
const CONTACT_CARD_CACHE_TTL: Record<string, number> = {
  dms: 60 * 60 * 1000,                    // 1 hour
  emails: 30 * 60 * 1000,                 // 30 minutes
  events: 30 * 60 * 1000,                 // 30 minutes
  icebreakers: 6 * 60 * 60 * 1000,        // 6 hours
  conversationStarters: 6 * 60 * 60 * 1000, // 6 hours
  pastMeetings: 30 * 60 * 1000,           // 30 minutes
  emailPersonalization: 60 * 60 * 1000,   // 1 hour
};
// Per-card cache TTLs for company cards
const COMPANY_CARD_CACHE_TTL: Record<string, number> = {
  boardMembers: 6 * 60 * 60 * 1000,           // 6 hours
  investors: 6 * 60 * 60 * 1000,              // 6 hours
  companyEmails: 30 * 60 * 1000,              // 30 minutes
  orgChart: 6 * 60 * 60 * 1000,              // 6 hours
  companyPastMeetings: 30 * 60 * 1000,        // 30 minutes
  companyMeetings: 30 * 60 * 1000,            // 30 minutes
  companyInsights: 12 * 60 * 60 * 1000,       // 12 hours
};
const DEFAULT_CARD_CACHE_TTL = 30 * 60 * 1000; // 30 min fallback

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
  Contact,
  Company,
  EmailTemplate,
  EmailTemplateType,
} from "@/types";
import { LinkedInPost } from "@/types/linkedin";

interface EmailTemplatesCacheData {
  templates: EmailTemplate[];
  timestamp: number;
  expiryDate: number;
}

interface DBEmailTemplatesCache {
  id: string;
  data: EmailTemplatesCacheData;
  timestamp: number;
}

interface EmailTemplateTypesCacheData {
  types: EmailTemplateType[];
  timestamp: number;
  expiryDate: number;
}

interface DBEmailTemplateTypesCache {
  id: string;
  data: EmailTemplateTypesCacheData;
  timestamp: number;
}

interface ContactCache {
  contactData: ContactApiResponse;
  personalityData: PersonalityInsightsApiResponse;
  keyPersonnel: KeyPersonnelResponse;
  linkedInPosts: LinkedInPost[];
}

// Interface for storing individual Contact objects
interface DBContactObject {
  id: string;
  data: Contact;
  timestamp: number;
}

// Per-card cache data for individual card API responses
interface ContactCardCacheData {
  cardType: string;
  contactId: string;
  data: unknown;
  timestamp: number;
  expiryDate: number;
}

interface DBContactCardCache {
  id: string; // composite: `${contactId}_${cardType}`
  data: ContactCardCacheData;
  timestamp: number;
}

// Deal page per-section cache types
export type DealCacheSectionType =
  | "deal_details"
  | "deal_activities"
  | "deal_events"
  | "upcoming_events"
  | "people_you_know"
  | "people_you_should_know"
  | "suggested_people_from_org"
  | "contact_activities";

interface DealSectionCacheData {
  dealId: string;
  sectionType: DealCacheSectionType;
  payload: unknown;
  timestamp: number;
}

interface DBDealCache {
  id: string; // composite: `${dealId}_${sectionType}`
  data: DealSectionCacheData;
  timestamp: number;
}

// Meeting page per-section cache types
export type MeetingCacheSectionType =
  | "meeting_details"
  | "meeting_summary"
  | "meeting_deals"
  | "companies"
  | "past_meetings"
  | "past_playbooks";

interface MeetingSectionCacheData {
  meetingId: string;
  sectionType: MeetingCacheSectionType;
  payload: unknown;
  timestamp: number;
}

interface DBMeetingCache {
  id: string; // composite: `${meetingId}_${sectionType}`
  data: MeetingSectionCacheData;
  timestamp: number;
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

// Contact list cache interfaces
interface ContactListCacheData {
  contacts: Contact[];
  hasMore: boolean;
  totalCount?: number;
  timestamp: number;
  expiryDate: number; // 1 hour expiry for list data
  searchQuery?: string;
  industryFilter?: string;
  sortBy?: string;
  sortOrder?: string;
}

interface DBContactListCache {
  id: string; // Cache key: "page_{pageNum}_{searchQuery}_{industryFilter}_{sortBy}_{sortOrder}"
  data: ContactListCacheData;
  timestamp: number;
}

// Company list cache interfaces
interface CompanyListCacheData {
  companies: Company[];
  hasMore: boolean;
  totalCount?: number;
  timestamp: number;
  expiryDate: number; // 1 hour expiry for list data
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: string;
}

interface DBCompanyListCache {
  id: string; // Cache key: "page_{pageNum}_{searchQuery}_{sortBy}_{sortOrder}"
  data: CompanyListCacheData;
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

// ===== EMAIL TEMPLATES CACHE FUNCTIONS =====

export const saveEmailTemplatesCache = async (
  templates: EmailTemplate[]
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const expiryDate = now + EMAIL_TEMPLATES_CACHE_EXPIRY;

    const cacheData: EmailTemplatesCacheData = {
      templates,
      timestamp: now,
      expiryDate,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([EMAIL_TEMPLATES_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(EMAIL_TEMPLATES_CACHE_STORE);
      const request = store.put({ id: "email_templates", data: cacheData, timestamp: now });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.error("Error saving email templates cache:", error);
    throw error;
  }
};

export const getEmailTemplatesCache = async (): Promise<EmailTemplate[] | null> => {
  try {
    const db = await getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([EMAIL_TEMPLATES_CACHE_STORE], "readonly");
      const store = transaction.objectStore(EMAIL_TEMPLATES_CACHE_STORE);
      const request = store.get("email_templates");

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBEmailTemplatesCache | undefined;
        const data = result?.data;
        if (!data) return resolve(null);
        if (!isCacheValid(data.timestamp, data.expiryDate)) return resolve(null);
        resolve(Array.isArray(data.templates) ? data.templates : null);
      };
    });
  } catch (error) {
    console.error("Error getting email templates cache:", error);
    return null;
  }
};

export const clearExpiredEmailTemplatesCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([EMAIL_TEMPLATES_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(EMAIL_TEMPLATES_CACHE_STORE);
      const index = store.index("expiryDate");
      const range = IDBKeyRange.upperBound(now);
      const request = index.openCursor(range);

      request.onerror = () => reject(request.error);
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };
    });
  } catch (error) {
    console.error("Error clearing expired email templates cache:", error);
    throw error;
  }
};

// ===== EMAIL TEMPLATE TYPES CACHE FUNCTIONS =====

export const saveEmailTemplateTypesCache = async (
  types: EmailTemplateType[]
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const expiryDate = now + EMAIL_TEMPLATES_CACHE_EXPIRY;

    const cacheData: EmailTemplateTypesCacheData = {
      types,
      timestamp: now,
      expiryDate,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([EMAIL_TEMPLATE_TYPES_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(EMAIL_TEMPLATE_TYPES_CACHE_STORE);
      const request = store.put({ id: "email_template_types", data: cacheData, timestamp: now });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.error("Error saving email template types cache:", error);
    throw error;
  }
};

export const getEmailTemplateTypesCache = async (): Promise<EmailTemplateType[] | null> => {
  try {
    const db = await getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([EMAIL_TEMPLATE_TYPES_CACHE_STORE], "readonly");
      const store = transaction.objectStore(EMAIL_TEMPLATE_TYPES_CACHE_STORE);
      const request = store.get("email_template_types");

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBEmailTemplateTypesCache | undefined;
        const data = result?.data;
        if (!data) return resolve(null);
        if (!isCacheValid(data.timestamp, data.expiryDate)) return resolve(null);
        resolve(Array.isArray(data.types) ? data.types : null);
      };
    });
  } catch (error) {
    console.error("Error getting email template types cache:", error);
    return null;
  }
};

export const clearExpiredEmailTemplateTypesCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([EMAIL_TEMPLATE_TYPES_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(EMAIL_TEMPLATE_TYPES_CACHE_STORE);
      const index = store.index("expiryDate");
      const range = IDBKeyRange.upperBound(now);
      const request = index.openCursor(range);

      request.onerror = () => reject(request.error);
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };
    });
  } catch (error) {
    console.error("Error clearing expired email template types cache:", error);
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
      if (!db.objectStoreNames.contains(CONTACT_LIST_CACHE_STORE)) {
        const store = db.createObjectStore(CONTACT_LIST_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }
      if (!db.objectStoreNames.contains(COMPANY_LIST_CACHE_STORE)) {
        const store = db.createObjectStore(COMPANY_LIST_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }

      if (!db.objectStoreNames.contains(EMAIL_TEMPLATES_CACHE_STORE)) {
        const store = db.createObjectStore(EMAIL_TEMPLATES_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }

      if (!db.objectStoreNames.contains(EMAIL_TEMPLATE_TYPES_CACHE_STORE)) {
        const store = db.createObjectStore(EMAIL_TEMPLATE_TYPES_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }

      if (!db.objectStoreNames.contains(CONTACT_CARD_CACHE_STORE)) {
        const store = db.createObjectStore(CONTACT_CARD_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!db.objectStoreNames.contains(DEAL_CACHE_STORE)) {
        const store = db.createObjectStore(DEAL_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!db.objectStoreNames.contains(MEETING_CACHE_STORE)) {
        const store = db.createObjectStore(MEETING_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!db.objectStoreNames.contains(SIDEBAR_CACHE_STORE)) {
        const store = db.createObjectStore(SIDEBAR_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(AGENDA_CACHE_STORE)) {
        const store = db.createObjectStore(AGENDA_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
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
      if (!db.objectStoreNames.contains(CONTACT_LIST_CACHE_STORE)) {
        const store = db.createObjectStore(CONTACT_LIST_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }
      if (!db.objectStoreNames.contains(COMPANY_LIST_CACHE_STORE)) {
        const store = db.createObjectStore(COMPANY_LIST_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }

      if (!db.objectStoreNames.contains(EMAIL_TEMPLATES_CACHE_STORE)) {
        const store = db.createObjectStore(EMAIL_TEMPLATES_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }

      if (!db.objectStoreNames.contains(EMAIL_TEMPLATE_TYPES_CACHE_STORE)) {
        const store = db.createObjectStore(EMAIL_TEMPLATE_TYPES_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
        store.createIndex("expiryDate", "data.expiryDate");
      }

      if (!db.objectStoreNames.contains(CONTACT_CARD_CACHE_STORE)) {
        const store = db.createObjectStore(CONTACT_CARD_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!db.objectStoreNames.contains(DEAL_CACHE_STORE)) {
        const store = db.createObjectStore(DEAL_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!db.objectStoreNames.contains(MEETING_CACHE_STORE)) {
        const store = db.createObjectStore(MEETING_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!db.objectStoreNames.contains(SIDEBAR_CACHE_STORE)) {
        const store = db.createObjectStore(SIDEBAR_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
      }
      if (!db.objectStoreNames.contains(AGENDA_CACHE_STORE)) {
        const store = db.createObjectStore(AGENDA_CACHE_STORE, {
          keyPath: "id",
        });
        store.createIndex("timestamp", "timestamp");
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

// ===== INDIVIDUAL CONTACT STORAGE FUNCTIONS =====

/**
 * Save individual Contact object to local storage
 */
export const saveContactObject = async (contact: Contact): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_STORE);
      const request = store.put({
        id: `contact_${contact.id}`,
        data: contact,
        timestamp: Date.now(),
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log(`[IndexedDB] Saved contact object: ${contact.firstName} ${contact.lastName}`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error saving contact object:', error);
    throw error;
  }
};

/**
 * Get individual Contact object from local storage
 */
export const getContactObject = async (contactId: string): Promise<Contact | null> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_STORE], "readonly");
      const store = transaction.objectStore(CONTACT_STORE);
      const request = store.get(`contact_${contactId}`);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBContactObject | undefined;
        if (result && result.data) {
          console.log(`[IndexedDB] Retrieved contact object: ${result.data.firstName} ${result.data.lastName}`);
          resolve(result.data);
        } else {
          resolve(null);
        }
      };
    });
  } catch (error) {
    console.error('Error getting contact object:', error);
    return null;
  }
};

/**
 * Update individual Contact object in local storage
 */
export const updateContactObject = async (contact: Contact): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_STORE);
      const request = store.put({
        id: `contact_${contact.id}`,
        data: {
          ...contact,
          modifiedDate: new Date().toISOString(),
        },
        timestamp: Date.now(),
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log(`[IndexedDB] Updated contact object: ${contact.firstName} ${contact.lastName}`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error updating contact object:', error);
    throw error;
  }
};

/**
 * Delete individual Contact object from local storage
 */
export const deleteContactObject = async (contactId: string): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_STORE);
      const request = store.delete(`contact_${contactId}`);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log(`[IndexedDB] Deleted contact object: ${contactId}`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error deleting contact object:', error);
    throw error;
  }
};

/**
 * Get all Contact objects from local storage
 */
export const getAllContactObjects = async (): Promise<Contact[]> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_STORE], "readonly");
      const store = transaction.objectStore(CONTACT_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const results = request.result as (DBContact | DBContactObject)[];
        const contacts = results
          .filter(item => item.id.startsWith('contact_') && item.data)
          .map(item => item.data as Contact)
          .filter((contact): contact is Contact => contact !== null && 'firstName' in contact);
        
        console.log(`[IndexedDB] Retrieved ${contacts.length} contact objects`);
        resolve(contacts);
      };
    });
  } catch (error) {
    console.error('Error getting all contact objects:', error);
    return [];
  }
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
  try {
    console.log('[IndexedDB] Starting database cleanup...');
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const storeNames = [
        CONTACT_STORE,
        COMPANY_STORE,
        KEY_PERSONNEL_STORE,
        CONTACT_API_CACHE_STORE,
        CONTACT_LIST_CACHE_STORE,
        COMPANY_LIST_CACHE_STORE,
        EMAIL_TEMPLATES_CACHE_STORE,
        EMAIL_TEMPLATE_TYPES_CACHE_STORE,
        CONTACT_CARD_CACHE_STORE,
        DEAL_CACHE_STORE,
        MEETING_CACHE_STORE,
        SIDEBAR_CACHE_STORE,
        AGENDA_CACHE_STORE
      ];
      // Filter to only stores that exist (handles first run before upgrade)
      const availableStores = storeNames.filter(name => db.objectStoreNames.contains(name));
      const transaction = db.transaction(availableStores, "readwrite");

      for (const name of availableStores) {
        transaction.objectStore(name).clear();
      }

      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => {
        console.log('[IndexedDB] All stores cleared successfully');
        resolve();
      };
    });
  } catch (error) {
    console.error('[IndexedDB] Error clearing database:', error);
    throw error;
  }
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

// ===== CONTACT LIST CACHE FUNCTIONS =====

/**
 * Generate cache key for contact list pagination
 */
const generateContactListCacheKey = (
  pageNum: number,
  searchQuery?: string,
  industryFilter?: string,
  sortBy?: string,
  sortOrder?: string
): string => {
  const parts = [
    `page_${pageNum}`,
    searchQuery ? `search_${encodeURIComponent(searchQuery)}` : '',
    industryFilter ? `industry_${encodeURIComponent(industryFilter)}` : '',
    sortBy ? `sort_${sortBy}` : '',
    sortOrder ? `order_${sortOrder}` : ''
  ].filter(Boolean);
  
  return parts.join('_');
};

/**
 * Check if contact list cache is still valid (not expired)
 */
const isContactListCacheValid = (timestamp: number, expiryDate: number): boolean => {
  const now = Date.now();
  return now < expiryDate;
};

/**
 * Save contact list cache with 1-hour expiry
 */
export const saveContactListCache = async (
  pageNum: number,
  contacts: Contact[],
  hasMore: boolean,
  totalCount?: number,
  searchQuery?: string,
  industryFilter?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const expiryDate = now + CONTACT_LIST_CACHE_EXPIRY;
    const cacheKey = generateContactListCacheKey(pageNum, searchQuery, industryFilter, sortBy, sortOrder);

    const cacheData: ContactListCacheData = {
      contacts,
      hasMore,
      totalCount,
      timestamp: now,
      expiryDate,
      searchQuery,
      industryFilter,
      sortBy,
      sortOrder,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_LIST_CACHE_STORE);
      const request = store.put({
        id: cacheKey,
        data: cacheData,
        timestamp: now,
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log(`Contact list cache saved for page ${pageNum}, expires: ${new Date(expiryDate).toISOString()}`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error saving contact list cache:', error);
    throw error;
  }
};

/**
 * Get contact list cache if valid (not expired)
 */
export const getContactListCache = async (
  pageNum: number,
  searchQuery?: string,
  industryFilter?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<DBContactListCache | null> => {
  try {
    const db = await getDB();
    const cacheKey = generateContactListCacheKey(pageNum, searchQuery, industryFilter, sortBy, sortOrder);

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readonly");
      const store = transaction.objectStore(CONTACT_LIST_CACHE_STORE);
      const request = store.get(cacheKey);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBContactListCache | undefined;

        if (!result) {
          console.log(`No contact list cache found for page ${pageNum}`);
          resolve(null);
          return;
        }

        // Always return cached data regardless of expiry (stale-while-revalidate pattern)
        console.log(`Contact list cache found for page ${pageNum}, timestamp: ${new Date(result.data.timestamp).toISOString()}`);
        resolve(result);
      };
    });
  } catch (error) {
    console.error('Error getting contact list cache:', error);
    return null;
  }
};

/**
 * Get all cached contact pages (for assembling complete list)
 */
export const getAllContactListCache = async (
  searchQuery?: string,
  industryFilter?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<Contact[]> => {
  try {
    const db = await getDB();
    const allContacts: Contact[] = [];
    let pageNum = 1;
    let hasMore = true;

    while (hasMore) {
      const cached = await getContactListCache(pageNum, searchQuery, industryFilter, sortBy, sortOrder);
      if (cached && cached.data.contacts.length > 0) {
        allContacts.push(...cached.data.contacts);
        hasMore = cached.data.hasMore;
        pageNum++;
      } else {
        hasMore = false;
      }
    }

    console.log(`Retrieved ${allContacts.length} contacts from cache across ${pageNum - 1} pages`);
    return allContacts;
  } catch (error) {
    console.error('Error getting all contact list cache:', error);
    return [];
  }
};

/**
 * Update contact in all cached pages (for edit operations)
 */
export const updateContactInCache = async (updatedContact: Contact): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_LIST_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allCacheEntries = request.result as DBContactListCache[];
        let updateCount = 0;

        // Update contact in each cached page where it exists
        allCacheEntries.forEach((cacheEntry) => {
          const contactIndex = cacheEntry.data.contacts.findIndex(c => c.id === updatedContact.id);
          if (contactIndex !== -1) {
            cacheEntry.data.contacts[contactIndex] = updatedContact;
            cacheEntry.data.timestamp = Date.now(); // Update timestamp
            
            // Save updated cache entry
            const updateTransaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
            const updateStore = updateTransaction.objectStore(CONTACT_LIST_CACHE_STORE);
            updateStore.put(cacheEntry);
            updateCount++;
          }
        });

        console.log(`Updated contact ${updatedContact.id} in ${updateCount} cached pages`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error updating contact in cache:', error);
    throw error;
  }
};

/**
 * Remove contact from all cached pages (for delete operations)
 */
export const removeContactFromCache = async (contactId: string): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_LIST_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allCacheEntries = request.result as DBContactListCache[];
        let removeCount = 0;

        // Remove contact from each cached page where it exists
        allCacheEntries.forEach((cacheEntry) => {
          const originalLength = cacheEntry.data.contacts.length;
          cacheEntry.data.contacts = cacheEntry.data.contacts.filter(c => c.id !== contactId);
          
          if (cacheEntry.data.contacts.length < originalLength) {
            cacheEntry.data.timestamp = Date.now(); // Update timestamp
            
            // Save updated cache entry
            const updateTransaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
            const updateStore = updateTransaction.objectStore(CONTACT_LIST_CACHE_STORE);
            updateStore.put(cacheEntry);
            removeCount++;
          }
        });

        console.log(`Removed contact ${contactId} from ${removeCount} cached pages`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error removing contact from cache:', error);
    throw error;
  }
};

/**
 * Add new contact to first page cache (for add operations)
 */
export const addContactToCache = async (
  newContact: Contact,
  searchQuery?: string,
  industryFilter?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<void> => {
  try {
    // Get first page cache
    const firstPageCache = await getContactListCache(1, searchQuery, industryFilter, sortBy, sortOrder);
    
    if (firstPageCache) {
      // Add contact to beginning of first page
      firstPageCache.data.contacts.unshift(newContact);
      firstPageCache.data.timestamp = Date.now();
      
      // Save updated first page
      await saveContactListCache(
        1,
        firstPageCache.data.contacts,
        firstPageCache.data.hasMore,
        firstPageCache.data.totalCount ? firstPageCache.data.totalCount + 1 : undefined,
        searchQuery,
        industryFilter,
        sortBy,
        sortOrder
      );
      
      console.log(`Added new contact ${newContact.id} to first page cache`);
    }
  } catch (error) {
    console.error('Error adding contact to cache:', error);
    throw error;
  }
};

/**
 * Clear all contact list cache entries
 */
export const clearContactListCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_LIST_CACHE_STORE);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log('Cleared all contact list cache entries');
        resolve();
      };
    });
  } catch (error) {
    console.error('Error clearing contact list cache:', error);
    throw error;
  }
};

/**
 * Clear expired contact list cache entries (cleanup utility)
 */
export const clearExpiredContactListCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_LIST_CACHE_STORE);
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
          console.log(`Cleared ${deletedCount} expired contact list cache entries`);
          resolve();
        }
      };
    });
  } catch (error) {
    console.error('Error clearing expired contact list cache:', error);
    throw error;
  }
};

// ===== COMPANY LIST CACHE FUNCTIONS =====

/**
 * Generate cache key for company list pagination
 */
const generateCompanyListCacheKey = (
  pageNum: number,
  searchQuery?: string,
  sortBy?: string,
  sortOrder?: string
): string => {
  const parts = [
    `page_${pageNum}`,
    searchQuery ? `search_${encodeURIComponent(searchQuery)}` : '',
    sortBy ? `sort_${sortBy}` : '',
    sortOrder ? `order_${sortOrder}` : ''
  ].filter(Boolean);
  
  return parts.join('_');
};

/**
 * Check if company list cache is still valid (not expired)
 */
const isCompanyListCacheValid = (timestamp: number, expiryDate: number): boolean => {
  const now = Date.now();
  return now < expiryDate;
};

/**
 * Save company list cache with 1-hour expiry
 */
export const saveCompanyListCache = async (
  pageNum: number,
  companies: Company[],
  hasMore: boolean,
  totalCount?: number,
  searchQuery?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const expiryDate = now + COMPANY_LIST_CACHE_EXPIRY;
    const cacheKey = generateCompanyListCacheKey(pageNum, searchQuery, sortBy, sortOrder);

    const cacheData: CompanyListCacheData = {
      companies,
      hasMore,
      totalCount,
      timestamp: now,
      expiryDate,
      searchQuery,
      sortBy,
      sortOrder,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(COMPANY_LIST_CACHE_STORE);
      const request = store.put({
        id: cacheKey,
        data: cacheData,
        timestamp: now,
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log(`Company list cache saved for page ${pageNum}, expires: ${new Date(expiryDate).toISOString()}`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error saving company list cache:', error);
    throw error;
  }
};

/**
 * Get company list cache if valid (not expired)
 */
export const getCompanyListCache = async (
  pageNum: number,
  searchQuery?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<DBCompanyListCache | null> => {
  try {
    const db = await getDB();
    const cacheKey = generateCompanyListCacheKey(pageNum, searchQuery, sortBy, sortOrder);

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readonly");
      const store = transaction.objectStore(COMPANY_LIST_CACHE_STORE);
      const request = store.get(cacheKey);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBCompanyListCache | undefined;

        if (!result) {
          console.log(`No company list cache found for page ${pageNum}`);
          resolve(null);
          return;
        }

        // Always return cached data regardless of expiry (stale-while-revalidate pattern)
        console.log(`Company list cache found for page ${pageNum}, timestamp: ${new Date(result.data.timestamp).toISOString()}`);
        resolve(result);
      };
    });
  } catch (error) {
    console.error('Error getting company list cache:', error);
    return null;
  }
};

/**
 * Get all cached company pages (for assembling complete list)
 */
export const getAllCompanyListCache = async (
  searchQuery?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<Company[]> => {
  try {
    const db = await getDB();
    const allCompanies: Company[] = [];
    let pageNum = 1;
    let hasMore = true;

    while (hasMore) {
      const cached = await getCompanyListCache(pageNum, searchQuery, sortBy, sortOrder);
      if (cached && cached.data.companies.length > 0) {
        allCompanies.push(...cached.data.companies);
        hasMore = cached.data.hasMore;
        pageNum++;
      } else {
        hasMore = false;
      }
    }

    console.log(`Retrieved ${allCompanies.length} companies from cache across ${pageNum - 1} pages`);
    return allCompanies;
  } catch (error) {
    console.error('Error getting all company list cache:', error);
    return [];
  }
};

/**
 * Update company in all cached pages (for edit operations)
 */
export const updateCompanyInCache = async (updatedCompany: Company): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(COMPANY_LIST_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allCacheEntries = request.result as DBCompanyListCache[];
        let updateCount = 0;

        // Update company in each cached page where it exists
        allCacheEntries.forEach((cacheEntry) => {
          const companyIndex = cacheEntry.data.companies.findIndex(c => c.id === updatedCompany.id);
          if (companyIndex !== -1) {
            cacheEntry.data.companies[companyIndex] = updatedCompany;
            cacheEntry.data.timestamp = Date.now(); // Update timestamp
            
            // Save updated cache entry
            const updateTransaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
            const updateStore = updateTransaction.objectStore(COMPANY_LIST_CACHE_STORE);
            updateStore.put(cacheEntry);
            updateCount++;
          }
        });

        console.log(`Updated company ${updatedCompany.id} in ${updateCount} cached pages`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error updating company in cache:', error);
    throw error;
  }
};

/**
 * Remove company from all cached pages (for delete operations)
 */
export const removeCompanyFromCache = async (companyId: string): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(COMPANY_LIST_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allCacheEntries = request.result as DBCompanyListCache[];
        let removeCount = 0;

        // Remove company from each cached page where it exists
        allCacheEntries.forEach((cacheEntry) => {
          const originalLength = cacheEntry.data.companies.length;
          cacheEntry.data.companies = cacheEntry.data.companies.filter(c => c.id !== companyId);
          
          if (cacheEntry.data.companies.length < originalLength) {
            cacheEntry.data.timestamp = Date.now(); // Update timestamp
            
            // Save updated cache entry
            const updateTransaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
            const updateStore = updateTransaction.objectStore(COMPANY_LIST_CACHE_STORE);
            updateStore.put(cacheEntry);
            removeCount++;
          }
        });

        console.log(`Removed company ${companyId} from ${removeCount} cached pages`);
        resolve();
      };
    });
  } catch (error) {
    console.error('Error removing company from cache:', error);
    throw error;
  }
};

/**
 * Add new company to first page cache (for add operations)
 */
export const addCompanyToCache = async (
  newCompany: Company,
  searchQuery?: string,
  sortBy?: string,
  sortOrder?: string
): Promise<void> => {
  try {
    // Get first page cache
    const firstPageCache = await getCompanyListCache(1, searchQuery, sortBy, sortOrder);
    
    if (firstPageCache) {
      // Add company to beginning of first page
      firstPageCache.data.companies.unshift(newCompany);
      firstPageCache.data.timestamp = Date.now();
      
      // Save updated first page
      await saveCompanyListCache(
        1,
        firstPageCache.data.companies,
        firstPageCache.data.hasMore,
        firstPageCache.data.totalCount ? firstPageCache.data.totalCount + 1 : undefined,
        searchQuery,
        sortBy,
        sortOrder
      );
      
      console.log(`Added new company ${newCompany.id} to first page cache`);
    }
  } catch (error) {
    console.error('Error adding company to cache:', error);
    throw error;
  }
};

/**
 * Clear all company list cache entries
 */
export const clearCompanyListCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(COMPANY_LIST_CACHE_STORE);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log('Cleared all company list cache entries');
        resolve();
      };
    });
  } catch (error) {
    console.error('Error clearing company list cache:', error);
    throw error;
  }
};

/**
 * Clear expired company list cache entries (cleanup utility)
 */
export const clearExpiredCompanyListCache = async (): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([COMPANY_LIST_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(COMPANY_LIST_CACHE_STORE);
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
          console.log(`Cleared ${deletedCount} expired company list cache entries`);
          resolve();
        }
      };
    });
  } catch (error) {
    console.error('Error clearing expired company list cache:', error);
    throw error;
  }
};

// ===== CONTACT CARD CACHE FUNCTIONS =====

/**
 * Save per-card API data to IndexedDB with card-type-specific TTL
 */
export const saveContactCardCache = async <T = unknown>(
  contactId: string,
  cardType: string,
  data: T
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const ttl = CONTACT_CARD_CACHE_TTL[cardType] || COMPANY_CARD_CACHE_TTL[cardType] || DEFAULT_CARD_CACHE_TTL;
    const expiryDate = now + ttl;
    const cacheId = `${contactId}_${cardType}`;

    const cacheData: ContactCardCacheData = {
      cardType,
      contactId,
      data,
      timestamp: now,
      expiryDate,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_CARD_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_CARD_CACHE_STORE);
      const request = store.put({
        id: cacheId,
        data: cacheData,
        timestamp: now,
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        try {
          await enforceLRU(CONTACT_CARD_CACHE_STORE, CONTACT_CARD_CACHE_MAX);
        } catch (e) {
          console.warn('LRU eviction failed for contact card cache:', e);
        }
        resolve();
      };
    });
  } catch (error) {
    console.error(`Error saving card cache for ${cardType}:`, error);
  }
};

/**
 * Get per-card cached data from IndexedDB (returns null if expired or missing)
 */
export const getContactCardCache = async <T = unknown>(
  contactId: string,
  cardType: string
): Promise<T | null> => {
  try {
    const db = await getDB();
    const cacheId = `${contactId}_${cardType}`;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_CARD_CACHE_STORE], "readonly");
      const store = transaction.objectStore(CONTACT_CARD_CACHE_STORE);
      const request = store.get(cacheId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBContactCardCache | undefined;

        if (!result) {
          resolve(null);
          return;
        }

        // Check if cache is still valid
        if (!isCacheValid(result.data.timestamp, result.data.expiryDate)) {
          // Remove expired cache
          const deleteTransaction = db.transaction([CONTACT_CARD_CACHE_STORE], "readwrite");
          const deleteStore = deleteTransaction.objectStore(CONTACT_CARD_CACHE_STORE);
          deleteStore.delete(cacheId);
          resolve(null);
          return;
        }

        resolve(result.data.data as T);
      };
    });
  } catch (error) {
    console.error(`Error getting card cache for ${cardType}:`, error);
    return null;
  }
};

/**
 * Delete per-card cache. If cardType is omitted, deletes ALL card caches for the contact.
 */
export const deleteContactCardCache = async (
  contactId: string,
  cardType?: string
): Promise<void> => {
  try {
    const db = await getDB();

    if (cardType) {
      // Delete a specific card cache
      const cacheId = `${contactId}_${cardType}`;
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([CONTACT_CARD_CACHE_STORE], "readwrite");
        const store = transaction.objectStore(CONTACT_CARD_CACHE_STORE);
        const request = store.delete(cacheId);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    }

    // Delete ALL card caches for this contact
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CONTACT_CARD_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(CONTACT_CARD_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allEntries = request.result as DBContactCardCache[];
        const prefix = `${contactId}_`;
        allEntries.forEach((entry) => {
          if (entry.id.startsWith(prefix)) {
            const delTx = db.transaction([CONTACT_CARD_CACHE_STORE], "readwrite");
            const delStore = delTx.objectStore(CONTACT_CARD_CACHE_STORE);
            delStore.delete(entry.id);
          }
        });
        resolve();
      };
    });
  } catch (error) {
    console.error(`Error deleting card cache for ${contactId}:`, error);
  }
};

// ===== Deal Page Cache Functions =====

const DEAL_CACHE_SECTION_TYPES: DealCacheSectionType[] = [
  "deal_details",
  "deal_activities",
  "deal_events",
  "upcoming_events",
  "people_you_know",
  "people_you_should_know",
  "suggested_people_from_org",
  "contact_activities",
];

export const saveDealSectionCache = async (
  dealId: string,
  sectionType: DealCacheSectionType,
  payload: unknown
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const cacheId = `${dealId}_${sectionType}`;

    const cacheData: DealSectionCacheData = {
      dealId,
      sectionType,
      payload,
      timestamp: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      const request = store.put({
        id: cacheId,
        data: cacheData,
        timestamp: now,
      } as DBDealCache);

      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        try {
          await enforceLRU(DEAL_CACHE_STORE, DEAL_CACHE_MAX);
        } catch (e) {
          console.warn('LRU eviction failed for deal cache:', e);
        }
        resolve();
      };
    });
  } catch (error) {
    console.error(`Error saving deal cache for ${sectionType}:`, error);
  }
};

export const getDealSectionCache = async <T = unknown>(
  dealId: string,
  sectionType: DealCacheSectionType
): Promise<T | null> => {
  try {
    const db = await getDB();
    const cacheId = `${dealId}_${sectionType}`;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readonly");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      const request = store.get(cacheId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBDealCache | undefined;
        if (!result) {
          resolve(null);
          return;
        }
        resolve(result.data.payload as T);
      };
    });
  } catch (error) {
    console.error(`Error getting deal cache for ${sectionType}:`, error);
    return null;
  }
};

export const getAllDealSectionCaches = async (
  dealId: string
): Promise<Partial<Record<DealCacheSectionType, unknown>>> => {
  try {
    const db = await getDB();
    const result: Partial<Record<DealCacheSectionType, unknown>> = {};

    const promises = DEAL_CACHE_SECTION_TYPES.map((sectionType) => {
      const cacheId = `${dealId}_${sectionType}`;
      return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction([DEAL_CACHE_STORE], "readonly");
        const store = transaction.objectStore(DEAL_CACHE_STORE);
        const request = store.get(cacheId);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const entry = request.result as DBDealCache | undefined;
          if (entry) {
            result[sectionType] = entry.data.payload;
          }
          resolve();
        };
      });
    });

    await Promise.all(promises);
    return result;
  } catch (error) {
    console.error(`Error getting all deal caches for ${dealId}:`, error);
    return {};
  }
};

export const deleteDealCache = async (dealId: string): Promise<void> => {
  try {
    const db = await getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allEntries = request.result as DBDealCache[];
        const prefix = `${dealId}_`;
        const deletePromises = allEntries
          .filter((entry) => entry.id.startsWith(prefix))
          .map((entry) => {
            return new Promise<void>((res, rej) => {
              const delTx = db.transaction([DEAL_CACHE_STORE], "readwrite");
              const delStore = delTx.objectStore(DEAL_CACHE_STORE);
              const delReq = delStore.delete(entry.id);
              delReq.onerror = () => rej(delReq.error);
              delReq.onsuccess = () => res();
            });
          });
        Promise.all(deletePromises).then(() => resolve()).catch(reject);
      };
    });
  } catch (error) {
    console.error(`Error deleting deal cache for ${dealId}:`, error);
  }
};

// ===== Meeting Page Cache Functions =====

const MEETING_CACHE_SECTION_TYPES: MeetingCacheSectionType[] = [
  "meeting_details",
  "meeting_summary",
  "meeting_deals",
  "companies",
  "past_meetings",
  "past_playbooks",
];

export const saveMeetingSectionCache = async (
  meetingId: string,
  sectionType: MeetingCacheSectionType,
  payload: unknown
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    const cacheId = `${meetingId}_${sectionType}`;

    const cacheData: MeetingSectionCacheData = {
      meetingId,
      sectionType,
      payload,
      timestamp: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([MEETING_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(MEETING_CACHE_STORE);
      const request = store.put({
        id: cacheId,
        data: cacheData,
        timestamp: now,
      } as DBMeetingCache);

      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        try {
          await enforceLRU(MEETING_CACHE_STORE, MEETING_CACHE_MAX);
        } catch (e) {
          console.warn('LRU eviction failed for meeting cache:', e);
        }
        resolve();
      };
    });
  } catch (error) {
    console.error(`Error saving meeting cache for ${sectionType}:`, error);
  }
};

export const getMeetingSectionCache = async <T = unknown>(
  meetingId: string,
  sectionType: MeetingCacheSectionType
): Promise<T | null> => {
  try {
    const db = await getDB();
    const cacheId = `${meetingId}_${sectionType}`;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([MEETING_CACHE_STORE], "readonly");
      const store = transaction.objectStore(MEETING_CACHE_STORE);
      const request = store.get(cacheId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBMeetingCache | undefined;
        if (!result) {
          resolve(null);
          return;
        }
        resolve(result.data.payload as T);
      };
    });
  } catch (error) {
    console.error(`Error getting meeting cache for ${sectionType}:`, error);
    return null;
  }
};

export const getAllMeetingSectionCaches = async (
  meetingId: string
): Promise<Partial<Record<MeetingCacheSectionType, unknown>>> => {
  try {
    const db = await getDB();
    const result: Partial<Record<MeetingCacheSectionType, unknown>> = {};

    const promises = MEETING_CACHE_SECTION_TYPES.map((sectionType) => {
      const cacheId = `${meetingId}_${sectionType}`;
      return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction([MEETING_CACHE_STORE], "readonly");
        const store = transaction.objectStore(MEETING_CACHE_STORE);
        const request = store.get(cacheId);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const entry = request.result as DBMeetingCache | undefined;
          if (entry) {
            result[sectionType] = entry.data.payload;
          }
          resolve();
        };
      });
    });

    await Promise.all(promises);
    return result;
  } catch (error) {
    console.error(`Error getting all meeting caches for ${meetingId}:`, error);
    return {};
  }
};

export const deleteMeetingCache = async (meetingId: string): Promise<void> => {
  try {
    const db = await getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([MEETING_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(MEETING_CACHE_STORE);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allEntries = request.result as DBMeetingCache[];
        const prefix = `${meetingId}_`;
        const deletePromises = allEntries
          .filter((entry) => entry.id.startsWith(prefix))
          .map((entry) => {
            return new Promise<void>((res, rej) => {
              const delTx = db.transaction([MEETING_CACHE_STORE], "readwrite");
              const delStore = delTx.objectStore(MEETING_CACHE_STORE);
              const delReq = delStore.delete(entry.id);
              delReq.onerror = () => rej(delReq.error);
              delReq.onsuccess = () => res();
            });
          });
        Promise.all(deletePromises).then(() => resolve()).catch(reject);
      };
    });
  } catch (error) {
    console.error(`Error deleting meeting cache for ${meetingId}:`, error);
  }
};

/**
 * Clear all user data on logout (IndexedDB, localStorage, sessionStorage)
 */
export const clearAllUserData = async (): Promise<void> => {
  try {
    console.log('[IndexedDB] Starting complete user data cleanup on logout...');

    // Clear all IndexedDB stores
    await clearDB();

    // Clear all localStorage items (tokens, flags, cached metadata, etc.)
    // This ensures keys like timezoneDismissed, askViviCards, weeklyRefreshTracker, etc. are removed.
    localStorage.clear();

    // Clear sessionStorage
    sessionStorage.clear();

    console.log('[IndexedDB] Complete user data cleanup finished successfully');
  } catch (error) {
    console.error('[IndexedDB] Error during user data cleanup:', error);
    // Even if there's an error, try to clear storage manually
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (storageError) {
      console.error('[IndexedDB] Error clearing storage manually:', storageError);
    }
    throw error;
  }
};

// ============================================================
// LRU Eviction
// ============================================================

/**
 * Enforce LRU eviction on a store — deletes oldest entries by timestamp
 * when the store exceeds maxEntries. Failures are silently caught.
 */
export const enforceLRU = async (
  storeName: string,
  maxEntries: number
): Promise<void> => {
  try {
    const db = await getDB();

    // Count entries
    const count: number = await new Promise((resolve, reject) => {
      const tx = db.transaction([storeName], "readonly");
      const store = tx.objectStore(storeName);
      const countReq = store.count();
      countReq.onsuccess = () => resolve(countReq.result);
      countReq.onerror = () => reject(countReq.error);
    });

    if (count <= maxEntries) return;

    const toDelete = count - maxEntries;

    // Open a cursor on the timestamp index (ascending = oldest first) and delete excess
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([storeName], "readwrite");
      const store = tx.objectStore(storeName);
      const index = store.index("timestamp");
      const cursorReq = index.openCursor(null, "next"); // oldest first
      let deleted = 0;

      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor && deleted < toDelete) {
          cursor.delete();
          deleted++;
          cursor.continue();
        }
      };

      tx.oncomplete = () => {
        console.log(`[LRU] Evicted ${deleted} entries from ${storeName}`);
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch (error) {
    // LRU eviction failure must not break the app
    console.error(`[LRU] Eviction error for ${storeName}:`, error);
  }
};

// ============================================================
// Sidebar Cache
// ============================================================

/**
 * Save sidebar menu groups to cache
 */
export const saveSidebarCache = async (menuGroups: unknown): Promise<void> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SIDEBAR_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(SIDEBAR_CACHE_STORE);
      store.put({
        id: "sidebar_menu",
        data: {
          menuGroups,
          timestamp: Date.now(),
        },
      });
      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();
    });
  } catch (error) {
    console.error("Error saving sidebar cache:", error);
  }
};

/**
 * Get cached sidebar menu groups
 */
export const getSidebarCache = async (): Promise<unknown | null> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SIDEBAR_CACHE_STORE], "readonly");
      const store = transaction.objectStore(SIDEBAR_CACHE_STORE);
      const request = store.get("sidebar_menu");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        if (!result) {
          resolve(null);
          return;
        }
        console.log(`[Sidebar Cache] Found cached sidebar data, timestamp: ${new Date(result.data.timestamp).toISOString()}`);
        resolve(result.data.menuGroups);
      };
    });
  } catch (error) {
    console.error("Error getting sidebar cache:", error);
    return null;
  }
};

// ============================================================
// Meeting List Cache
// ============================================================

/**
 * Save full meeting list response to cache
 */
export const saveMeetingListCache = async (data: {
  nowList: unknown[];
  todayList: unknown[];
  tomorrowList: unknown[];
  reminderList: unknown[];
  pastEventList: unknown[];
}): Promise<void> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([MEETING_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(MEETING_CACHE_STORE);
      store.put({
        id: "meeting_list",
        data: {
          ...data,
          timestamp: Date.now(),
        },
      });
      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();
    });
  } catch (error) {
    console.error("Error saving meeting list cache:", error);
  }
};

/**
 * Get cached meeting list data
 */
export const getMeetingListCache = async (): Promise<{
  nowList: unknown[];
  todayList: unknown[];
  tomorrowList: unknown[];
  reminderList: unknown[];
  pastEventList: unknown[];
} | null> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([MEETING_CACHE_STORE], "readonly");
      const store = transaction.objectStore(MEETING_CACHE_STORE);
      const request = store.get("meeting_list");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        if (!result) {
          resolve(null);
          return;
        }
        console.log(`[Meeting List Cache] Found cached meeting list, timestamp: ${new Date(result.data.timestamp).toISOString()}`);
        const { nowList, todayList, tomorrowList, reminderList, pastEventList } = result.data;
        resolve({ nowList, todayList, tomorrowList, reminderList, pastEventList });
      };
    });
  } catch (error) {
    console.error("Error getting meeting list cache:", error);
    return null;
  }
};

// ============================================================
// Deal List Cache
// ============================================================

/**
 * Save deal list page to cache
 */
export const saveDealListCache = async (
  pageNum: number,
  deals: unknown[],
  hasMore: boolean,
  searchQuery?: string
): Promise<void> => {
  try {
    const db = await getDB();
    const cacheKey = `deal_list_page_${pageNum}_search_${searchQuery || ''}`;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      store.put({
        id: cacheKey,
        data: {
          deals,
          hasMore,
          timestamp: Date.now(),
        },
      });
      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();
    });
  } catch (error) {
    console.error("Error saving deal list cache:", error);
  }
};

/**
 * Get cached deal list page
 */
export const getDealListCache = async (
  pageNum: number,
  searchQuery?: string
): Promise<{ deals: unknown[]; hasMore: boolean } | null> => {
  try {
    const db = await getDB();
    const cacheKey = `deal_list_page_${pageNum}_search_${searchQuery || ''}`;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readonly");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      const request = store.get(cacheKey);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        if (!result) {
          resolve(null);
          return;
        }
        console.log(`[Deal List Cache] Found cached deal list page ${pageNum}, timestamp: ${new Date(result.data.timestamp).toISOString()}`);
        resolve({ deals: result.data.deals, hasMore: result.data.hasMore });
      };
    });
  } catch (error) {
    console.error("Error getting deal list cache:", error);
    return null;
  }
};

// ===== AGENDA CACHE FUNCTIONS =====

const AGENDA_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export const saveAgendaCache = async (date: string, data: unknown): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([AGENDA_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(AGENDA_CACHE_STORE);
      const request = store.put({ id: date, data, timestamp: now });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.error("Error saving agenda cache:", error);
  }
};

export const getAgendaCache = async (date: string): Promise<unknown | null> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([AGENDA_CACHE_STORE], "readonly");
      const store = transaction.objectStore(AGENDA_CACHE_STORE);
      const request = store.get(date);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        if (!result) return resolve(null);
        if (Date.now() - result.timestamp > AGENDA_CACHE_TTL) return resolve(null);
        resolve(result.data);
      };
    });
  } catch (error) {
    console.error("Error getting agenda cache:", error);
    return null;
  }
};

// ===== Contact Timeline Cache (SAL-232) =====
// Reuses deal_cache store with key prefix "contact_timeline_"

const CONTACT_TIMELINE_CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export const saveContactTimelineCache = async (
  key: string,
  items: unknown[]
): Promise<void> => {
  try {
    const db = await getDB();
    const now = Date.now();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readwrite");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      const request = store.put({
        id: key,
        data: { dealId: key, sectionType: "contact_activities", payload: items, timestamp: now },
        timestamp: now,
      } as DBDealCache);
      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        try { await enforceLRU(DEAL_CACHE_STORE, DEAL_CACHE_MAX); } catch { /* ignore */ }
        resolve();
      };
    });
  } catch (error) {
    console.error("Error saving contact timeline cache:", error);
  }
};

export const getContactTimelineCache = async <T = unknown>(
  key: string
): Promise<T[] | null> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DEAL_CACHE_STORE], "readonly");
      const store = transaction.objectStore(DEAL_CACHE_STORE);
      const request = store.get(key);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as DBDealCache | undefined;
        if (!result) return resolve(null);
        if (Date.now() - result.timestamp > CONTACT_TIMELINE_CACHE_TTL) return resolve(null);
        resolve(result.data.payload as T[]);
      };
    });
  } catch (error) {
    console.error("Error getting contact timeline cache:", error);
    return null;
  }
};
