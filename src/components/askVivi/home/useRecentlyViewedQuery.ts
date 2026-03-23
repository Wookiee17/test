import { useQuery } from '@tanstack/react-query';
import { config } from '@/config/env';
import type { CrmRecord } from './types';

// TODO: Replace with actual endpoint ID once confirmed with backend
const RECENTLY_VIEWED_ENDPOINT = 'RECENTLY_VIEWED_ENDPOINT_TBD';

const getAuthToken = () => localStorage.getItem('authToken') ?? '';

export function useRecentlyViewedQuery(type?: string) {
  return useQuery<CrmRecord[]>({
    queryKey: ['recently-viewed', type ?? 'all'],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '10' });
      if (type) params.set('type', type);
      const res = await fetch(
        `${config.apis.main}/${RECENTLY_VIEWED_ENDPOINT}?${params.toString()}`,
        {
          headers: {
            authToken: getAuthToken(),
            accept: 'application/json',
          },
        }
      );
      if (!res.ok) throw new Error('Recently viewed API error');
      const json = await res.json();
      return json.data?.items ?? [];
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
    // Return empty array on error so panels degrade gracefully
    placeholderData: [],
  });
}
