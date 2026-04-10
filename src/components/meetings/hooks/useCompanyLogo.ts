import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';

/**
 * Fetches a company logo via the A7C92E1F endpoint.
 * Pass domain and/or linkedin URL. Caches for 30 minutes.
 */
export function useCompanyLogo(domain?: string | null, linkedin?: string | null) {
  return useQuery<string | null>({
    queryKey: ['company-logo', domain ?? '', linkedin ?? ''],
    queryFn: () => agendaApi.getCompanyLogo(domain, linkedin),
    enabled: !!(domain || linkedin),
    staleTime: 30 * 60 * 1000,
    retry: 0,
  });
}
