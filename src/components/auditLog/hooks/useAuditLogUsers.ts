import { useQuery } from '@tanstack/react-query';
import { API_BASE_URL } from '@/lib/utils';

const USERS_ENDPOINT = '345C8531';

export interface AuditLogUser {
  id: string;
  firstName: string;
  lastName: string;
}

export function useAuditLogUsers(enabled: boolean) {
  return useQuery<AuditLogUser[]>({
    queryKey: ['auditLogUsers'],
    queryFn: async () => {
      const authToken = localStorage.getItem('authToken');
      const res = await fetch(`${API_BASE_URL}/${USERS_ENDPOINT}`, {
        headers: { ...(authToken ? { authToken } : {}) },
      });
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      // 345C8531 returns array directly
      const users = Array.isArray(data) ? data : (data.users ?? []);
      return users as AuditLogUser[];
    },
    enabled,
    staleTime: 5 * 60_000,
  });
}
