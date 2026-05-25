interface EnvConfig {
  // Core
  VITE_APP_ENV: 'development' | 'staging' | 'production';

  // API Base URLs
  VITE_API_BASE_URL: string;
  VITE_CORE_API_BASE_URL: string;
  VITE_COMPANY_API_BASE_URL: string;
  VITE_PERSON_API_BASE_URL: string;
  VITE_STOCK_DATA_API_BASE_URL: string;
  VITE_GOLANG_API_BASE_URL: string;
  VITE_PERSON_ENRICHMENT_API_BASE_URL: string;
  VITE_GOOGLE_AI_API_BASE_URL: string;
  VITE_NEO4J_API_BASE_URL: string;
  VITE_ROLEPLAY_API_BASE_URL: string;
  VITE_FILE_SEARCH_API_URL: string;
  VITE_VIVI_AGENT_API_BASE_URL: string;
  VITE_MEETINGS_DATA_API_BASE_URL: string;
  VITE_DOCUMENTS_API_BASE_URL: string;

  // API Endpoints (IDs)
  VITE_API_ENDPOINT_GET_MENU_ITEMS: string;
  VITE_API_ENDPOINT_GET_USERS: string;
  VITE_API_ENDPOINT_GET_ROLES: string;
  VITE_API_ENDPOINT_GET_FEATURES: string;
  VITE_API_ENDPOINT_GET_PERMISSIONS: string;
  VITE_API_ENDPOINT_CREATE_PERMISSIONS: string;
  VITE_API_ENDPOINT_GET_INTEGRATIONS: string;
  VITE_API_ENDPOINT_GET_INSTALLED_INTEGRATIONS: string;
  VITE_API_ENDPOINT_UNSUBSCRIBE: string;
  VITE_API_ENDPOINT_REQUEST_OTP: string;
  VITE_API_ENDPOINT_VERIFY_OTP: string;
  VITE_API_ENDPOINT_GET_FEATURE_AND_PERMISSIONS: string;
  VITE_API_ENDPOINT_CREATE_COMPANY: string;
  VITE_API_ENDPOINT_EDIT_COMPANY: string;
  VITE_API_ENDPOINT_DELETE_COMPANY: string;
  VITE_API_ENDPOINT_CREATE_CONTACT: string;
  VITE_API_ENDPOINT_EDIT_CONTACT: string;
  VITE_API_ENDPOINT_DELETE_CONTACT: string;
  VITE_API_ENDPOINT_GET_CONTACTS: string;
  VITE_API_ENDPOINT_GET_COMPANIES: string;
  VITE_API_ENDPOINT_SEARCH_COMPANIES: string;
  VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE: string;
}

const env = (import.meta.env as unknown) as EnvConfig;

// Validate required environment variables
const requiredEnvVars: (keyof EnvConfig)[] = [
  'VITE_APP_ENV',
  'VITE_API_BASE_URL',
  'VITE_CORE_API_BASE_URL',
  'VITE_COMPANY_API_BASE_URL',
  'VITE_PERSON_API_BASE_URL',
  'VITE_STOCK_DATA_API_BASE_URL',
  'VITE_GOLANG_API_BASE_URL',
  'VITE_PERSON_ENRICHMENT_API_BASE_URL',
  'VITE_GOOGLE_AI_API_BASE_URL',
  'VITE_NEO4J_API_BASE_URL',
  'VITE_ROLEPLAY_API_BASE_URL',
  'VITE_FILE_SEARCH_API_URL',
  // Add other required environment variables here
];

// Check for missing required environment variables in production
if (import.meta.env.PROD) {
  const missingVars = requiredEnvVars.filter(
    (key) => !env[key] || env[key] === ''
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`
    );
  }
}

export const config = {
  // Core app config
  app: {
    env: env.VITE_APP_ENV,
    isDev: env.VITE_APP_ENV === 'development',
    isStaging: env.VITE_APP_ENV === 'staging',
    isProd: env.VITE_APP_ENV === 'production',
  },

  // API Configuration
  api: {
    baseUrl: env.VITE_API_BASE_URL,
    companyUrl: env.VITE_COMPANY_API_BASE_URL,
    endpoints: {
      menuItems: env.VITE_API_ENDPOINT_GET_MENU_ITEMS,
      users: env.VITE_API_ENDPOINT_GET_USERS,
      roles: env.VITE_API_ENDPOINT_GET_ROLES,
      features: env.VITE_API_ENDPOINT_GET_FEATURES,
      permissions: {
        get: env.VITE_API_ENDPOINT_GET_PERMISSIONS,
        create: env.VITE_API_ENDPOINT_CREATE_PERMISSIONS,
      },
      integrations: {
        list: env.VITE_API_ENDPOINT_GET_INTEGRATIONS,
        installed: env.VITE_API_ENDPOINT_GET_INSTALLED_INTEGRATIONS,
      },
      auth: {
        requestOtp: env.VITE_API_ENDPOINT_REQUEST_OTP,
        verifyOtp: env.VITE_API_ENDPOINT_VERIFY_OTP,
      },
      unsubscribe: env.VITE_API_ENDPOINT_UNSUBSCRIBE,
      featureAndPermissions: env.VITE_API_ENDPOINT_GET_FEATURE_AND_PERMISSIONS,
      companies: {
        list: env.VITE_API_ENDPOINT_GET_COMPANIES,
        search: env.VITE_API_ENDPOINT_SEARCH_COMPANIES,
        create: env.VITE_API_ENDPOINT_CREATE_COMPANY,
        edit: env.VITE_API_ENDPOINT_EDIT_COMPANY,
        delete: env.VITE_API_ENDPOINT_DELETE_COMPANY,
      },
      contacts: {
        list: env.VITE_API_ENDPOINT_GET_CONTACTS,
        create: env.VITE_API_ENDPOINT_CREATE_CONTACT,
        edit: env.VITE_API_ENDPOINT_EDIT_CONTACT,
        delete: env.VITE_API_ENDPOINT_DELETE_CONTACT,
      },
      attendees: {
        createOther: env.VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE,
      },
    },
  },

  // API Base URLs
  apis: {
    main: env.VITE_API_BASE_URL,
    core: env.VITE_CORE_API_BASE_URL,
    company: env.VITE_COMPANY_API_BASE_URL,
    person: env.VITE_PERSON_API_BASE_URL,
    stock: env.VITE_STOCK_DATA_API_BASE_URL,
    golang: env.VITE_GOLANG_API_BASE_URL,
    personEnrichment: env.VITE_PERSON_ENRICHMENT_API_BASE_URL,
    googleAI: env.VITE_GOOGLE_AI_API_BASE_URL,
    neo4j: env.VITE_NEO4J_API_BASE_URL,
    roleplay: env.VITE_ROLEPLAY_API_BASE_URL,
    fileSearch: env.VITE_FILE_SEARCH_API_URL,
    viviAgent: env.VITE_VIVI_AGENT_API_BASE_URL,
    meetingsData: env.VITE_MEETINGS_DATA_API_BASE_URL,
    documents: env.VITE_DOCUMENTS_API_BASE_URL,
  },

  // PostHog
} as const;

export default config;
