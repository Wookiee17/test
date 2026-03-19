import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';

export function useAgendaQuery() {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return useQuery({
    queryKey: ['agenda', today],
    queryFn: () => agendaApi.getMeetings(today),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
