import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const API_BASE_URL = 'https://4d93dee3.1pageplus.com';
export const GoLang_API_BASE_URL = 'https://09459418.1pageplus.com/api/v1';
export const Person_enrichment_GoLang_API_BASE_URL = 'https://1a3b94fd.1pageplus.com/api/v2';
export const GoLang_API_BASE_URL2 = 'https://cfddb2e8.1pageplus.com';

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
export const CreateContact = '29E47320';