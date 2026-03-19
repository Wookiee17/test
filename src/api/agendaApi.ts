import { config } from '@/config/env';
import type { AgendaMeeting } from '@/components/askVivi/home/types';

const getAuthToken = () => localStorage.getItem('authToken') ?? '';

// A579667E is the endpoint ID for the agenda/meetings API
const AGENDA_ENDPOINT = 'A579667E';

export const agendaApi = {
  getMeetings: async (date: string): Promise<AgendaMeeting[]> => {
    const res = await fetch(
      `${config.apis.company}/api/v1/${AGENDA_ENDPOINT}?date=${date}`,
      {
        headers: {
          authToken: getAuthToken(),
          accept: 'application/json',
        },
      }
    );
    if (!res.ok) throw new Error(`Agenda API error: ${res.status}`);
    const json = await res.json();
    return json.data?.meetings ?? [];
  },
};
