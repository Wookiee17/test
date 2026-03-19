import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';

export function useAgendaQuery() {
  const today = new Date().toISOString().slice(0, 10);

  return useQuery({
    queryKey: ['agenda', today],
    queryFn: () => agendaApi.getMeetings(today),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
