import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';

export function useAgendaQuery() {
  const userId = localStorage.getItem('userId') ?? localStorage.getItem('email') ?? '';
  const today = new Date().toISOString().slice(0, 10);

  return useQuery({
    queryKey: ['agenda', userId, today],
    queryFn: () => agendaApi.getMeetings(userId, today),
    staleTime: 5 * 60 * 1000,
    retry: 1,
    enabled: !!userId,
  });
}
