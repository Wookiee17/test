import { config } from '@/config/env';

/**
 * Get the full API URL by appending the endpoint to the base URL
 * @param endpoint - The API endpoint (e.g., '/users')
 * @returns Full URL (e.g., 'https://api.example.com/api/users')
 */
export const getApiUrl = (endpoint: string): string => {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${config.api.baseUrl}/${cleanEndpoint}`;
};

/**
 * Helper to create API endpoints with proper base URL
 */
export const apiEndpoints = {
  auth: {
    login: () => getApiUrl('auth/login'),
    logout: () => getApiUrl('auth/logout'),
    refresh: () => getApiUrl('auth/refresh'),
  },
  users: {
    me: () => getApiUrl('users/me'),
    byId: (id: string) => getApiUrl(`users/${id}`),
    list: () => getApiUrl('users'),
  },
  // Add more API endpoints here as needed
} as const;
