import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';
import { useAgendaQuery } from './useAgendaQuery';
import { useLinkedInPic } from './useLinkedInPic';
import type { AgendaContact, AgendaResponse } from './types';

interface CrmCardsRowProps {
  onCardClick: (name: string) => void;
  date?: string;
  agendaData?: AgendaResponse;
  agendaLoading?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?';
  return ((parts[0][0] ?? '') + (parts[parts.length - 1][0] ?? '')).toUpperCase();
}

function ContactCard({ contact, onClick }: { contact: AgendaContact; onClick: () => void }) {
  const { data: linkedInPic } = useLinkedInPic(
    !contact.profile_pic ? contact.linked_in : null
  );
  const pic = contact.profile_pic || linkedInPic;

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1 w-16 shrink-0 hover:opacity-80 teams-transition"
      title={contact.name}
    >
      {pic ? (
        <img
          src={pic}
          alt={contact.name}
          className="w-10 h-10 rounded-full object-cover"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-[#6264A7] text-white text-xs font-semibold flex items-center justify-center">
          {getInitials(contact.name)}
        </div>
      )}
      <span className="text-xs text-center truncate w-full text-foreground">
        {contact.name}
      </span>
    </button>
  );
}

export function CrmCardsRow({ onCardClick, date, agendaData, agendaLoading }: CrmCardsRowProps) {
  const query = useAgendaQuery(date);
  const data = agendaData !== undefined ? agendaData : query.data;
  const isLoading = agendaLoading !== undefined ? agendaLoading : query.isLoading;
  const contacts = data?.contacts;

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

  if (!contacts || contacts.length === 0) return null;

  return (
    <div className="w-full overflow-x-hidden">
      <Carousel opts={{ align: 'start', dragFree: true }}>
        <CarouselContent className="-ml-2">
          {contacts.map((contact) => (
            <CarouselItem key={contact.id} className="pl-2 basis-auto">
              <ContactCard contact={contact} onClick={() => onCardClick(contact.name)} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-3" />
        <CarouselNext className="-right-3" />
      </Carousel>
    </div>
  );
}
