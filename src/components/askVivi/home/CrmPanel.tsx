import {
  BuildingRegular,
  PersonRegular,
  BriefcaseRegular,
} from '@fluentui/react-icons';
import { useRecentlyViewedQuery } from './useRecentlyViewedQuery';

type PanelType = 'accounts' | 'people' | 'deals';

interface CrmPanelProps {
  type: PanelType;
  label: string;
}

const iconMap: Record<PanelType, React.ReactNode> = {
  accounts: <BuildingRegular className="w-4 h-4 text-[#6264A7] flex-shrink-0" />,
  people: <PersonRegular className="w-4 h-4 text-[#6264A7] flex-shrink-0" />,
  deals: <BriefcaseRegular className="w-4 h-4 text-[#6264A7] flex-shrink-0" />,
};

export function CrmPanel({ type, label }: CrmPanelProps) {
  const { data: records, isLoading, isError } = useRecentlyViewedQuery(type);
  const icon = iconMap[type];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 py-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-5 rounded bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-muted-foreground text-xs text-center py-2">
        Could not load {label.toLowerCase()}
      </p>
    );
  }

  if (!records || records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 gap-2 text-muted-foreground">
        <span className="opacity-40">{icon}</span>
        <p className="text-xs">No recent {label.toLowerCase()}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 overflow-y-auto max-h-[220px]">
      {records.map((record) => (
        <div key={record.id} className="flex items-center gap-2 py-1">
          {icon}
          <span className="text-sm truncate text-foreground">{record.name}</span>
        </div>
      ))}
    </div>
  );
}
