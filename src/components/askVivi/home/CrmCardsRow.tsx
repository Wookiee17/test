import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';
import { useRecentlyViewedQuery } from './useRecentlyViewedQuery';
import type { CrmRecord } from './types';

interface CrmCardsRowProps {
  onCardClick: (name: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?';
  return ((parts[0][0] ?? '') + (parts[parts.length - 1][0] ?? '')).toUpperCase();
}

function CrmCard({ record, onClick }: { record: CrmRecord; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1 w-16 shrink-0 hover:opacity-80 teams-transition"
      title={record.name}
    >
      {record.avatarUrl ? (
        <img
          src={record.avatarUrl}
          alt={record.name}
          className="w-10 h-10 rounded-full object-cover"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-[#6264A7] text-white text-xs font-semibold flex items-center justify-center">
          {getInitials(record.name)}
        </div>
      )}
      <span className="text-xs text-center truncate w-full text-foreground">
        {record.name}
      </span>
    </button>
  );
}

export function CrmCardsRow({ onCardClick }: CrmCardsRowProps) {
  const { data: records, isLoading } = useRecentlyViewedQuery();

  if (isLoading) {
    return (
      <div className="w-full flex items-center gap-4 px-2 overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1 flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
            <div className="w-10 h-2 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (!records || records.length === 0) return null;

  return (
    <div className="w-full overflow-x-hidden">
      <Carousel opts={{ align: 'start', dragFree: true }}>
        <CarouselContent className="-ml-2">
          {records.map((record) => (
            <CarouselItem key={record.id} className="pl-2 basis-auto">
              <CrmCard record={record} onClick={() => onCardClick(record.name)} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-3" />
        <CarouselNext className="-right-3" />
      </Carousel>
    </div>
  );
}
