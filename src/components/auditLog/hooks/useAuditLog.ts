import { useQuery } from '@tanstack/react-query';
import { API_BASE_URL } from '@/lib/utils';

const AUDIT_LOG_ENDPOINT = '7A3F2B1C';

interface AuditLogEntry {
  id: string;
  userId: string;
  orgId: string;
  entityType: string;
  action: string;
  entityId: string;
  description: string | null;
  createdDate: string;
}

async function fetchAuditLog(): Promise<AuditLogEntry[]> {
  const authToken = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/${AUDIT_LOG_ENDPOINT}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { authToken } : {}),
    },
  });
  if (!response.ok) {
    throw new Error('Failed to fetch audit log');
  }
  const json = await response.json();
  return Array.isArray(json) ? json : (json.data ?? []);
}

export function useAuditLog(enabled: boolean) {
  return useQuery({
    queryKey: ['auditLog'],
    queryFn: fetchAuditLog,
    enabled,
    staleTime: 30_000,
  });
}

export type { AuditLogEntry };
