import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/utils';

const AUDIT_LOG_ENDPOINT = 'D4E5F6A7';

export interface AuditLogFilters {
  search?: string;
  entityType?: string;
  action?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  pageSize?: number;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  orgId: string;
  entityType: string;
  action: string;
  entityId: string;
  description: string | null;
  feature: string | null;
  createdDate: string;
  userName: string;
  featureName: string;
  logText: string;
}

export interface AuditLogResponse {
  data: AuditLogEntry[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

async function fetchAuditLog(
  page: number,
  filters: AuditLogFilters,
): Promise<AuditLogResponse> {
  const authToken = localStorage.getItem('authToken');
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(filters.pageSize ?? 20),
  });
  if (filters.search) params.set('search', filters.search);
  if (filters.entityType) params.set('entityType', filters.entityType);
  if (filters.action) params.set('action', filters.action);
  if (filters.userId) params.set('userId', filters.userId);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);

  const response = await fetch(`${API_BASE_URL}/${AUDIT_LOG_ENDPOINT}?${params}`, {
    method: 'GET',
    headers: { ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) },
  });
  if (!response.ok) throw new Error('Failed to fetch audit log');
  const json = await response.json();
  return {
    data: json.data ?? [],
    page: json.page ?? page,
    pageSize: json.pageSize ?? 20,
    totalCount: json.totalCount ?? 0,
    totalPages: json.totalPages ?? 1,
  };
}

export function useAuditLog(enabled: boolean, filters: AuditLogFilters = {}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [allEntries, setAllEntries] = useState<AuditLogEntry[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Reset pagination when filters change
  const resetKey = JSON.stringify(filters);
  useEffect(() => {
    setCurrentPage(1);
    setAllEntries([]);
  }, [resetKey]);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ['auditLog', filters, currentPage],
    queryFn: () => fetchAuditLog(currentPage, filters),
    enabled,
    staleTime: 30_000,
  });

  // Accumulate pages
  useEffect(() => {
    if (!data) return;
    setTotalCount(data.totalCount);
    setTotalPages(data.totalPages);
    setAllEntries((prev) =>
      currentPage === 1 ? data.data : [...prev, ...data.data]
    );
  }, [data, currentPage]);

  const hasNextPage = currentPage < totalPages;

  const fetchNextPage = () => {
    if (hasNextPage && !isFetching) {
      setCurrentPage((p) => p + 1);
    }
  };

  return {
    allEntries,
    totalCount,
    isLoading: isLoading && currentPage === 1 && allEntries.length === 0,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage: isFetching && currentPage > 1,
  };
}
