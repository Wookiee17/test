import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const API_BASE_URL = 'https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net';
export const GoLang_API_BASE_URL = 'https://saleslife-company-data-811039469089.europe-north1.run.app/api/v1';
export const Person_enrichment_GoLang_API_BASE_URL = 'https://saleslife-person-data-811039469089.europe-north1.run.app/api/v2';
export const GoLang_API_BASE_URL2 = 'https://cfddb2e8.1pageplus.com';
export const GoLang_API_BASE_URL3 = 'https://saleslife-neo4j-api-811039469089.europe-north1.run.app/api/v2';
export const GoLang_API_BASE_URL4 = 'https://saleslife-roleplay-api.azurewebsites.net';

export const GetMenuItems = '9777BE8E';
export const GetUsers = '9C3189E6';
export const GetRoles = 'F20F055F';
export const GetFeatures = 'FB580045';
export const GetPermissions = '615517ED';
export const CreatePermissions = '8FEAF403';
export const GetIntegrations = '1866654F';
export const GetInstalledIntegrations = '5E6440D4';
export const RequestOTP = 'DF083EE3';
export const VerifyOTP = 'D7A434C8';
export const GetFeatureAndPermissions = '680DE206';
export const CreateCompany = '43523E35';
export const EditCompany = 'D084B87D';
export const DeleteCompany = 'B16D1E38';
export const CreateContact = '29E47320';
export const EditContact = '1DD34893';
export const DeleteContact = '374EAE39';
export const GetContacts = 'F19EDEBA';
export const GetCompanies = 'F06762A0';
export const SearchCompanies = 'CC70ADA0';
export const SearchContacts = '0DD9175F';

/**
 * Capitalizes the first letter of a string
 * @param text The text to capitalize
 * @returns The text with the first letter capitalized
 */
export function capitalizeFirstLetter(text: string | null | undefined): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Converts a string to Title Case (capitalizes the first letter of each word)
 * @param text The text to convert to Title Case
 * @returns The text in Title Case format
 */
export function toTitleCase(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const API_ENDPOINTS = {
  GET_FEATURES: "features",
  GET_FEATURE_PERMISSIONS: "feature-permissions",
  GET_INTEGRATIONS: "integrations",
  GET_INSTALLED_INTEGRATIONS: "installed-integrations",
  GET_MENU_ITEMS: "FB580045",
  GET_USERS: "users",
  GET_GROUPS: "groups",
  GET_COMPANIES: "companies",
  GET_ROLES: "roles",
  GET_KNOWLEDGE_GROUPS: "knowledge-groups",
  SAVE_PLAYBOOK: "FCDFA30F",
  // SAVE_PLAYBOOK: "C4CA83CF",
  EDIT_PLAYBOOK: "61CAAB7E",
  // EDIT_PLAYBOOK: "01143310",
  GET_BATTLE_CARDS: "916636EC",
  CREATE_BATTLE_CARD: "0BE35DBE",
  // GET_PLAYBOOKS: "2D0540EA",
  GET_PLAYBOOKS: "78097086",
  DELETE_PLAYBOOK: "D4E8A9F3",
  DELETE_BATTLE_CARD: "8CE8759A",
  EDIT_BATTLE_CARD: "8F478704",
  GET_SUCCESS_ENTRIES: "HubSpotExporter/8D568D87",
  GET_INDUSTRY_LIST: "C3DDE147",
  GET_TAG_TYPES: "61168940",
  UPDATE_SUCCESS: "8D5EA00B",
  UPLOAD_DOCUMENT: "CFDAF79E",
  GET_DOCUMENTS: "D5E8A7C1",
} as const;
