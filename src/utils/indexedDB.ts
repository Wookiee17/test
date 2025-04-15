const DB_NAME = 'saleslife';
const DB_VERSION = 3; // Increment version to trigger upgrade
const CONTACT_STORE = 'contacts';
const COMPANY_STORE = 'companies';
const KEY_PERSONNEL_STORE = 'key_personnel';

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
  LinkedInPostsResponse
} from '@/types';
import { LinkedInPost } from '@/types/linkedin';

interface ContactCache {
  contactData: ContactApiResponse;
  personalityData: PersonalityInsightsApiResponse;
  keyPersonnel: KeyPersonnelResponse;
  linkedInPosts: LinkedInPost[];
}

export interface YahooFinanceStockData {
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
}

interface YahooFinanceNewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  guid: string;
}

export interface YahooFinanceNewsData {
  meta: {
    ticker: string | null;
    processedTime: string;
    version: string;
    status: number;
    copywrite: string;
  };
  body: YahooFinanceNewsItem[];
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

export const saveContactPersonnel = async (id: string, data: KeyPersonnelResponse): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([KEY_PERSONNEL_STORE], 'readwrite');
    const store = transaction.objectStore(KEY_PERSONNEL_STORE);
    const request = store.put({
      id,
      data,
      timestamp: Date.now()
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getContactPersonnel = async (id: string): Promise<DBKeyPersonnel | null> => {
  try {
    const db = await getDB();
    console.log('Getting contact personnel for id:', id);
    console.log('Available stores:', Array.from(db.objectStoreNames));
    
    return new Promise((resolve, reject) => {
      try {
        const transaction = db.transaction([KEY_PERSONNEL_STORE], 'readonly');
        const store = transaction.objectStore(KEY_PERSONNEL_STORE);
        const request = store.get(id);

        request.onerror = () => {
          console.error('Error getting contact personnel:', request.error);
          reject(request.error);
        };
        request.onsuccess = () => resolve(request.result || null);
      } catch (error) {
        console.error('Error in transaction:', error);
        reject(error);
      }
    });
  } catch (error) {
    console.error('Error in getContactPersonnel:', error);
    throw error;
  }
};

export const initDB = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    console.log('Initializing IndexedDB...');
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Error initializing IndexedDB:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      console.log('IndexedDB initialized successfully');
      const db = request.result;
      console.log('Available stores:', Array.from(db.objectStoreNames));
      resolve();
    };

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      console.log('Upgrading IndexedDB...');
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(CONTACT_STORE)) {
        const store = db.createObjectStore(CONTACT_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains(COMPANY_STORE)) {
        const store = db.createObjectStore(COMPANY_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains(KEY_PERSONNEL_STORE)) {
        const store = db.createObjectStore(KEY_PERSONNEL_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
    };
  });
};

export const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    console.log('Getting IndexedDB connection...');
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => {
      console.error('Error getting IndexedDB:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      const db = request.result;
      console.log('Got IndexedDB connection, available stores:', Array.from(db.objectStoreNames));
      resolve(db);
    };
    
    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      console.log('Upgrading IndexedDB in getDB...');
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Create stores if they don't exist
      if (!db.objectStoreNames.contains(CONTACT_STORE)) {
        const store = db.createObjectStore(CONTACT_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains(COMPANY_STORE)) {
        const store = db.createObjectStore(COMPANY_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains(KEY_PERSONNEL_STORE)) {
        const store = db.createObjectStore(KEY_PERSONNEL_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
    };
  });
};

export const saveContact = async (id: string, data: ContactCache): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONTACT_STORE], 'readwrite');
    const store = transaction.objectStore(CONTACT_STORE);
    const request = store.put({
      id,
      data,
      timestamp: Date.now()
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getContact = async (id: string): Promise<DBContact | null> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONTACT_STORE], 'readonly');
    const store = transaction.objectStore(CONTACT_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || null);
  });
};

export const saveCompany = async (id: string, data: CompanyCache): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([COMPANY_STORE], 'readwrite');
    const store = transaction.objectStore(COMPANY_STORE);
    const request = store.put({
      id,
      data,
      timestamp: Date.now()
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getCompany = async (id: string): Promise<DBCompany | null> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([COMPANY_STORE], 'readonly');
    const store = transaction.objectStore(COMPANY_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || null);
  });
};

export const clearDB = async (): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONTACT_STORE, COMPANY_STORE], 'readwrite');
    const contactStore = transaction.objectStore(CONTACT_STORE);
    const companyStore = transaction.objectStore(COMPANY_STORE);

    const contactClearRequest = contactStore.clear();
    const companyClearRequest = companyStore.clear();

    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => resolve();
  });
};
