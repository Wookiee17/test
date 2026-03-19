import { config } from '@/config/env';
import type { AgendaMeeting } from '@/components/askVivi/home/types';

const getAuthToken = () => localStorage.getItem('authToken') ?? '';
const getUserId = () =>
  localStorage.getItem('userId') ?? localStorage.getItem('email') ?? '';

export const agendaApi = {
  getMeetings: async (userId: string, date: string): Promise<AgendaMeeting[]> => {
    const res = await fetch(
      `${config.apis.meetingsData}/api/v1/${userId}?date=${date}`,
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

  getUserId,
};
