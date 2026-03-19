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

export interface CrmRecord {
  id: string;
  name: string;
  type: 'contact' | 'account' | 'deal' | 'people';
  avatarUrl?: string | null;
  initials?: string;
}

export interface HomePanel {
  type: 'accounts' | 'people' | 'deals' | 'meetings';
  label: string;
  status: 'loading' | 'error' | 'empty' | 'loaded';
  items: CrmRecord[] | AgendaMeeting[];
}
