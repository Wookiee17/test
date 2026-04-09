import { config } from '@/config/env';
import type { AgendaResponse } from '@/components/askVivi/home/types';

const getAuthToken = () => localStorage.getItem('authToken') ?? '';

// A579667E is the endpoint ID for the agenda/meetings API
const AGENDA_ENDPOINT = 'A579667E';

// 4113F7B2 is the endpoint ID for LinkedIn profile pic enrichment
const PROFILE_PIC_ENDPOINT = '4113F7B2';

// A7C92E1F is the endpoint ID for company logo enrichment
const COMPANY_LOGO_ENDPOINT = 'A7C92E1F';

export const agendaApi = {
  getAgenda: async (date: string, fetchOnline = false): Promise<AgendaResponse> => {
    const res = await fetch(
      `${config.apis.company}/api/v1/${AGENDA_ENDPOINT}?date=${date}&fetchOnline=${fetchOnline}`,
      {
        headers: {
          authToken: getAuthToken(),
          accept: 'application/json',
        },
      }
    );
    if (!res.ok) throw new Error(`Agenda API error: ${res.status}`);
    const json = await res.json();
    return {
      meetings: json.data?.meetings ?? [],
      contacts: json.data?.contacts ?? [],
      accounts: json.data?.accounts ?? [],
      deals: json.data?.deals ?? [],
    };
  },

  getCompanyLogo: async (domain?: string | null, linkedin?: string | null): Promise<string | null> => {
    if (!domain && !linkedin) return null;
    const params = new URLSearchParams();
    if (domain) params.set('domain', domain);
    if (linkedin) params.set('linkedin', linkedin);
    const res = await fetch(
      `${config.apis.company}/api/v1/${COMPANY_LOGO_ENDPOINT}?${params.toString()}`,
      {
        headers: {
          authToken: getAuthToken(),
          accept: 'application/json',
        },
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success) return null;
    const logo = typeof json.data === 'string' ? json.data.trim() : (json.data?.logo ?? json.data?.url ?? '');
    return logo || null;
  },

  getProfilePic: async (linkedinUrl: string): Promise<string | null> => {
    const res = await fetch(
      `${config.apis.person}/api/v2/${PROFILE_PIC_ENDPOINT}?linkedin_url=${encodeURIComponent(linkedinUrl)}&x-client=saleslife`,
      {
        headers: {
          authToken: getAuthToken(),
          accept: 'application/json',
        },
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success) return null;
    const pic = typeof json.data === 'string' ? json.data.trim() : '';
    const msg = typeof json.message === 'string' ? json.message.toLowerCase() : '';
    if (!pic || msg.includes('invalid url')) return null;
    return pic;
  },
};
