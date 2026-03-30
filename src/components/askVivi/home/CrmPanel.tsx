import { useNavigate } from 'react-router-dom';
import { Building, Users, Handshake } from 'lucide-react';
import { useAgendaQuery } from './useAgendaQuery';
import { useLinkedInPic } from './useLinkedInPic';
import type { AgendaResponse } from './types';

type PanelType = 'accounts' | 'people' | 'deals';

interface CrmPanelProps {
  type: PanelType;
  label: string;
  date?: string;
  agendaData?: AgendaResponse;
  agendaLoading?: boolean;
}

interface CrmRecord {
  id: string;
  name: string;
  pic: string | null;
  linkedIn: string | null;
  email: string | null;
  website?: string | null;
}

const iconMap: Record<PanelType, React.ReactNode> = {
  accounts: <Building className="w-5 h-5 text-[#6264A7] flex-shrink-0" />,
  people: <Users className="w-5 h-5 text-[#6264A7] flex-shrink-0" />,
  deals: <Handshake className="w-5 h-5 text-[#6264A7] flex-shrink-0" />,
};

function CrmRow({ record, fallbackIcon, onClick }: { record: CrmRecord; fallbackIcon: React.ReactNode; onClick?: () => void }) {
  const { data: linkedInPic } = useLinkedInPic(
    !record.pic ? record.linkedIn : null
  );
  const pic = record.pic || linkedInPic;

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2 py-1 rounded${onClick ? ' cursor-pointer hover:bg-muted/60 teams-transition' : ''}`}
    >
      {pic ? (
        <img src={pic} alt={record.name} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
      ) : (
        fallbackIcon
      )}
      <span className="text-sm font-medium truncate text-foreground">{record.name}</span>
    </div>
  );
}

const routePrefix: Record<PanelType, string> = {
  accounts: '/a/',
  people: '/c/',
  deals: '/d/',
};

export function CrmPanel({ type, label, date, agendaData, agendaLoading }: CrmPanelProps) {
  const navigate = useNavigate();
  const query = useAgendaQuery(date);
  const data = agendaData !== undefined ? agendaData : query.data;
  const isLoading = agendaLoading !== undefined ? agendaLoading : query.isLoading;
  const icon = iconMap[type];
  const prefix = routePrefix[type];

  const records: CrmRecord[] = (() => {
    if (!data) return [];
    if (type === 'people')
      return data.contacts.map((c) => ({
        id: c.id,
        name: c.name,
        pic: c.profile_pic ?? null,
        linkedIn: c.linked_in ?? null,
        email: c.email ?? null,
      }));
    if (type === 'accounts')
      return data.accounts.map((a) => ({
        id: a.id,
        name: a.name as string,
        pic: (a.logo as string) || null,
        linkedIn: (a.linkedin as string) || null,
        email: null,
        website: (a.website as string) || (a.domain as string) || null,
      }));
    if (type === 'deals')
      return data.deals.map((d) => ({
        id: d.id,
        name: (d.name ?? 'Unnamed Deal') as string,
        pic: (d.logo as string) || null,
        linkedIn: null,
        email: null,
      }));
    return [];
  })();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 py-1 flex-1 min-h-0">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-5 rounded bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 min-h-0 gap-2 text-muted-foreground">
        <span className="opacity-40">{icon}</span>
        <p className="text-xs">No recent {label.toLowerCase()}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 overflow-y-auto flex-1 min-h-0 scrollbar-none">
      {records.map((record) => (
        <CrmRow
            key={record.id}
            record={record}
            fallbackIcon={icon}
            onClick={() => {
              if (type === 'accounts') {
                const domainParam = record.website ? `?domain=${encodeURIComponent(record.website)}` : '';
                navigate(`${prefix}${record.id}${domainParam}`, { state: { companyName: record.name } });
              } else {
                navigate(`${prefix}${record.id}`, { state: { email: record.email, linkedIn: record.linkedIn, name: record.name } });
              }
            }}
          />
      ))}
    </div>
  );
}
