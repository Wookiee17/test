import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';

/**
 * Fetches a LinkedIn profile picture for a given LinkedIn URL.
 * Returns the pic URL or null. Caches aggressively (30 min stale).
 */
export function useLinkedInPic(linkedinUrl: string | null | undefined) {
  return useQuery<string | null>({
    queryKey: ['linkedin-pic', linkedinUrl],
    queryFn: () => agendaApi.getProfilePic(linkedinUrl!),
    enabled: !!linkedinUrl,
    staleTime: 30 * 60 * 1000,
    retry: 0,
  });
}
