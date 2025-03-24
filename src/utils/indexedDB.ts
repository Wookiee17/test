const DB_NAME = 'saleslife';
const DB_VERSION = 2;
const CONTACT_STORE = 'contacts';
const COMPANY_STORE = 'companies';

import { 
  ContactApiResponse, 
  PersonalityInsightsApiResponse,
  CompanyApiResponse,
  CompanyApiResponseSetB,
  CompanyApiResponseSetC,
  CompanyApiResponseSetD,
  CompanyApiResponseSetE,
  KeyPersonnelResponse
} from '@/types';

interface ContactCache {
  contactData: ContactApiResponse;
  personalityData: PersonalityInsightsApiResponse;
}

interface CompanyCache {
  companyData: CompanyApiResponse;
  companyDataB: CompanyApiResponseSetB;
  companyDataC: CompanyApiResponseSetC;
  companyDataD: CompanyApiResponseSetD;
  companyDataE: CompanyApiResponseSetE;
  keyPersonnel: KeyPersonnelResponse;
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

export const initDB = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(CONTACT_STORE)) {
        const store = db.createObjectStore(CONTACT_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains(COMPANY_STORE)) {
        const store = db.createObjectStore(COMPANY_STORE, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
    };
  });
};

export const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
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
