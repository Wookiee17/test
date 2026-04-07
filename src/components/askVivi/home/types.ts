export interface AgendaMeeting {
  id: string;
  subject: string;
  start: string;
  end: string;
  lstart?: number;
  lend?: number;
  location?: string | null;
  onlinemeetinglink?: string | null;
  isorganizer: boolean;
  isallday?: boolean;
  isactive?: boolean;
  description?: string;
}

export interface AgendaContact {
  id: string;
  name: string;
  linked_in?: string | null;
  email?: string | null;
  designation?: string | null;
  profile_pic?: string | null;
  meeting_times?: { start: string; end: string }[];
}

export interface AgendaAccount {
  id: string;
  name: string;
  meeting_times?: { start: string; end: string }[];
  [key: string]: unknown;
}

export interface AgendaDeal {
  id: string;
  name?: string;
  logo?: string | null;
  meeting_times?: { start: string; end: string }[];
  [key: string]: unknown;
}

export interface AgendaResponse {
  meetings: AgendaMeeting[];
  contacts: AgendaContact[];
  accounts: AgendaAccount[];
  deals: AgendaDeal[];
}

export interface CrmRecord {
  id: string;
  name: string;
  type: 'contact' | 'account' | 'deal' | 'people';
  avatarUrl?: string | null;
  initials?: string;
}
