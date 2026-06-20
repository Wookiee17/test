import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import appVersion from "@/version";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
import { config } from "@/config/env";

// Export API base URLs from environment config
export const {
  API_BASE_URL,
  CORE_API_BASE_URL,
  GoLang_API_BASE_URL,
  Person_enrichment_GoLang_API_BASE_URL,
  GoLang_API_BASE_URL2,
  GoLang_API_BASE_URL3,
  GoLang_API_BASE_URL4,
  GoLang_Company_Url,
  GoLang_Person_Url,
  GoLang_Stock_Url,
  ViviAgent_API_URL,
  MEETINGS_DATA_API_BASE_URL,
  GetMenuItems,
  GetUsers,
  GetRoles,
  GetFeatures,
  GetPermissions,
  CreatePermissions,
  GetIntegrations,
  GetInstalledIntegrations,
  RequestOTP,
  VerifyOTP,
  GetFeatureAndPermissions,
  CreateCompany,
  EditCompany,
  DeleteCompany,
  CreateContact,
  EditContact,
  DeleteContact,
  GetContacts,
  GetCompanies,
  SearchCompanies,
} = {
  // API Base URLs
  API_BASE_URL: config.apis.main,
  CORE_API_BASE_URL: config.apis.core,
  GoLang_API_BASE_URL: config.apis.golang,
  Person_enrichment_GoLang_API_BASE_URL: config.apis.personEnrichment,
  GoLang_API_BASE_URL2: config.apis.fileSearch,
  GoLang_API_BASE_URL3: config.apis.neo4j,
  GoLang_API_BASE_URL4: config.apis.roleplay,
  GoLang_Company_Url: config.apis.company,
  GoLang_Person_Url: config.apis.person,
  GoLang_Stock_Url: config.apis.stock,
  ViviAgent_API_URL: config.apis.viviAgent,
  MEETINGS_DATA_API_BASE_URL: config.apis.meetingsData,
  // API Endpoints
  GetMenuItems: config.api.endpoints.menuItems,
  GetUsers: config.api.endpoints.users,
  GetRoles: config.api.endpoints.roles,
  GetFeatures: config.api.endpoints.features,
  GetPermissions: config.api.endpoints.permissions.get,
  CreatePermissions: config.api.endpoints.permissions.create,
  GetIntegrations: config.api.endpoints.integrations.list,
  GetInstalledIntegrations: config.api.endpoints.integrations.installed,
  RequestOTP: config.api.endpoints.auth.requestOtp,
  VerifyOTP: config.api.endpoints.auth.verifyOtp,
  GetFeatureAndPermissions: config.api.endpoints.featureAndPermissions,
  CreateCompany: config.api.endpoints.companies.create,
  EditCompany: config.api.endpoints.companies.edit,
  DeleteCompany: config.api.endpoints.companies.delete,
  CreateContact: config.api.endpoints.contacts.create,
  EditContact: config.api.endpoints.contacts.edit,
  DeleteContact: config.api.endpoints.contacts.delete,
  GetContacts: config.api.endpoints.contacts.list,
  GetCompanies: config.api.endpoints.companies.list,
  SearchCompanies: config.api.endpoints.companies.search,
} as const;

// Additional API endpoints for pagination
export const SearchContacts = "0DD9175F";
export const GetContactsPaginated = "F4012DB6";
// SAL-597: manual contact stage override (PATCH stage; SalesLife-only, not pushed to CRM)
export const UpdateContactStage = "F7C3A291";
export const GetCompaniesPaginated = "47D7D715";
export const SearchCompaniesPaginated = "CC70ADA0";
export const GetDealContactActivities = "C7D8E9F0";
export const GetAssociableActivities = "A9F2C6D4";
export const GetUnassociatedActivities = "F0E1D2C3";
export const GetCompanyAssociatedContacts = "B1D6E3A7";
export const GetDealAssociatedContacts = "D2F7A4C1";
export const AssociateDealActivities = "8A1D2E3F";
export const DisassociateDealActivities = "9B5C6D7E";

/**
 * Capitalizes the first letter of a string
 * @param text The text to capitalize
 * @returns The text with the first letter capitalized
 */
export function capitalizeFirstLetter(text: string | null | undefined): string {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Converts a string to Title Case (capitalizes the first letter of each word)
 * @param text The text to convert to Title Case
 * @returns The text in Title Case format
 */
export function toTitleCase(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const API_ENDPOINTS = {
  GET_FEATURES: "features",
  GET_FEATURE_PERMISSIONS: "feature-permissions",
  GET_INTEGRATIONS: "integrations",
  GET_INSTALLED_INTEGRATIONS: "installed-integrations",
  GET_MENU_ITEMS: "9777BE8E",
  GET_USERS: "users",
  GET_GROUPS: "groups",
  GET_COMPANIES: "companies",
  GET_ROLES: "roles",
  GET_KNOWLEDGE_GROUPS: "knowledge-groups",
  SAVE_PLAYBOOK: "642E7B8D",
  // SAVE_PLAYBOOK: "C4CA83CF",
  EDIT_PLAYBOOK: "EB1A2B07",
  // EDIT_PLAYBOOK: "01143310",
  GET_BATTLE_CARDS: "916636EC",
  CREATE_BATTLE_CARD: "0BE35DBE",
  // GET_PLAYBOOKS: "2D0540EA",
  GET_PLAYBOOKS: "DFF73F59",
  DELETE_PLAYBOOK: "829D7CA9",
  DELETE_BATTLE_CARD: "8CE8759A",
  EDIT_BATTLE_CARD: "8F478704",
  GET_SUCCESS_ENTRIES: "HubSpotExporter/8D568D87",
  GET_INDUSTRY_LIST: "C3DDE147",
  GET_TAG_TYPES: "61168940",
  UPDATE_SUCCESS: "8D5EA00B",
  UPLOAD_DOCUMENT: "CFDAF79E",
  GET_DOCUMENTS: "D5E8A7C1",
  GET_DM_TEMPLATES: "5479B1B2",
  CREATE_DM_TEMPLATE: "293716ED",
  UPDATE_DM_TEMPLATE: "5479B1B2",
  DELETE_DM_TEMPLATE: "B34DB6E3",

  GET_EMAIL_TEMPLATE_TYPES: "ETT2B3C4",
  CREATE_EMAIL_TEMPLATE_TYPE: "CETT1A2B3",
  GET_CUSTOMER_EMAIL_TEMPLATE_TYPES: "CETT2B3C4",
  UPDATE_EMAIL_TEMPLATE_TYPE: "CETT3C4D5",
  GET_EMAIL_TEMPLATES: "ET2B3C4D",
  GET_EMAIL_TEMPLATE_VERSIONS: "ETV1A2B3",
  SET_EMAIL_TEMPLATE_VERSION_LIVE: "ETV2B3C4",
  CREATE_EMAIL_TEMPLATE: "ET1A2B3C",
  UPDATE_EMAIL_TEMPLATE: "ET4D5E6F",
  DELETE_EMAIL_TEMPLATE: "ET5E6F7G",

  // ICP (Ideal Customer Profile) — simple industry + company-size segments
  ICP_SIMPLE_IICP: "simple/iicp",
  ICP_SIMPLE_SICP: "simple/sicp",
  ICP_SIMPLE_GENERATE: "simple/generate",
  ICP_SIMPLE_SEGMENT: "simple/segment",         // GET /api/Icp/{endpoint}/{segmentId}
  ICP_SIMPLE_STATUS: "simple/generate/status",  // GET /api/Icp/{endpoint}
  ICP_SIMPLE_DETAIL: "simple/detail",           // GET /api/Icp/simple/detail?type=&group=

  // Deal Score — composite scoring, ghost flags, qualification signals
  DEAL_SCORE: "L1M2N3O4",
  DEAL_SCORE_HISTORY: "M2N3O4P5",
  DEAL_QUALIFICATION_OVERRIDE: "N3O4P5Q6",
  DEAL_QUALIFICATION_CONFLICT: "O4P5Q6R7",
  DEAL_SCORE_TRIGGER: "P5Q6R7S8",
  DEAL_PIPELINE_SCORES: "Q6R7S8T9",

  // Deal Intelligence — combined DI data (authToken auth)
  DEAL_INTELLIGENCE: "0C8AEB15",

  // DI endpoints (JWT-based, used by existing DI flows)
  DI_DEAL_SUMMARY: "0942556A",
  DI_STAKEHOLDERS: "22350B8D",
  DI_MILESTONES: "8A86D261",
  DI_INSIGHTS: "222B54C1",
  DI_INSIGHT_DETAIL: "BC050CD4",
  DI_CRM_ACTIVITIES: "1015AE70",
  DI_NARRATIVE: "K1L2M3N4",
  DI_NARRATIVE_REFRESH: "BC5669FF",
  DI_BUSINESS_CASE: "I9J0K1L2",
  DI_BUSINESS_CASE_GENERATE: "J0K1L2M3",
  DI_INTERACTION_MAP: "9B77A261",

  DI_SIMILAR_LOST_DEALS: "4E04F717",
  DI_SIMILAR_WON_DEALS: "A08485E3",

  // Meeting Summary Delivery — 018-meeting-summary-delivery
  SUMMARY_TRIGGER_MEETING: "41CD5091",     // POST ?callID= (camelCase — backend contract)
  SUMMARY_TRIGGER_CUMULATIVE: "A7D3F901", // POST ?call_id= (snake_case — backend contract)
  SUMMARY_CUMULATIVE_DEAL: "B2E4C812",    // GET ?deal_id= (cumulative summary by deal)

  // SAL-435 — create Other Attendee on an event (Path A/B/C body shapes)
  CREATE_OTHER_ATTENDEE: "F4A3B8C2",

  // SAL-130 — Unhandled Events (competitor mentions + objections)
  FETCH_UNHANDLED_EVENTS: "C9A14F2B",   // GET  — paginated, filterable events list
  MARK_UNHANDLED_EVENT:   "D7B25E3C",   // PATCH — update handled status (owner only)

  // SAL-601 — Deal CRUD
  DEAL_CREATE:    "A3F2D1B4",   // POST   — create deal
  DEAL_GET_BY_ID: "C7E9F0A2",   // GET    — /C7E9F0A2/<id>
  DEAL_UPDATE:    "B5D3C8E1",   // PATCH  — /B5D3C8E1/<id>
  DEAL_DELETE:    "D4A6B2F9",   // DELETE — /D4A6B2F9/<id>

  // Deals pipeline/kanban view
  DEAL_PIPELINE:          "64AC602D",   // GET    — deals grouped by stage for kanban
  DEAL_PIPELINE_SUMMARY:  "E5C1F0D2",   // GET    — pipeline summary: totalPipelineValue, dealCount
  DEAL_WIN_RATE:          "118CE1D4",   // GET    — winRatePercentage, wonDealCount, lostDealCount
  DEAL_AVG_SIZE:          "B3F9A1C7",   // GET    — avgDealSize, activeDealCount
  DEAL_QUOTA_ATTAINMENT:  "2F4B8E1A",   // GET    — attainmentPercentage, closedWonAmount, quotaTarget
  DEAL_WEIGHTED_FORECAST: "F6C3D1A9",   // GET    — weightedForecastValue, closedWonValue, stageBreakdown
} as const;

export const DEAL_STAGE_OPTIONS = [
  "Appointment Scheduled",
  "Qualified To Buy",
  "Presentation Scheduled",
  "Decision Maker Bought-in",
  "Contract Sent",
  "Closed Won",
] as const;

export function getAppVersionParam(): string {
  return `appVersion=${encodeURIComponent(appVersion.version)}`;
}
