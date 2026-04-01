import { config } from '@/config/env';
import type {
  ReleaseNote,
  ReleaseNotesListResponse,
  CreateReleaseNoteRequest,
  UpdateReleaseNoteRequest,
  AppVersion,
} from '@/types';

const BASE = config.apis.main;

function authHeaders(): Record<string, string> {
  return {
    authToken: localStorage.getItem('authToken') || '',
    'Content-Type': 'application/json',
  };
}

export const releaseNotesApi = {
  list: async (page: number, pageSize = 30): Promise<ReleaseNotesListResponse> => {
    const res = await fetch(
      `${BASE}/E5B8F2C4?page=${page}&pageSize=${pageSize}`,
      { headers: authHeaders() }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  getById: async (id: string): Promise<ReleaseNote> => {
    const res = await fetch(`${BASE}/F6C9A3D5/${id}`, {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  create: async (data: CreateReleaseNoteRequest): Promise<ReleaseNote> => {
    const res = await fetch(`${BASE}/D4A7E1B3`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  update: async (id: string, data: UpdateReleaseNoteRequest): Promise<ReleaseNote> => {
    const res = await fetch(`${BASE}/A7D4B5E6/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  delete: async (id: string): Promise<{ message: string }> => {
    const res = await fetch(`${BASE}/B8E5C6F7/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  listVersions: async (page = 1, pageSize = 30): Promise<{ versions: AppVersion[] }> => {
    const res = await fetch(`${BASE}/C3D8F9B1?page=${page}&pageSize=${pageSize}`, {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },
};
