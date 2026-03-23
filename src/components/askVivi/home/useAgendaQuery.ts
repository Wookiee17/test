import { useQuery } from '@tanstack/react-query';
import { agendaApi } from '@/api/agendaApi';
import type { AgendaResponse } from './types';

function getLocalDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function useAgendaQuery(date?: string) {
  const queryDate = date || getLocalDate();

  return useQuery<AgendaResponse>({
    queryKey: ['agenda', queryDate],
    queryFn: () => agendaApi.getAgenda(queryDate),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
