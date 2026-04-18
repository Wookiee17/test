import { CommunityEvent } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface CommunityEventsCardProps {
  events: CommunityEvent[];
}

export const CommunityEventsCard = ({ events }: CommunityEventsCardProps) => {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Community Events
      </h2>
      <div className="space-y-4">
        {events.map((event, index) => (
          <div key={index} className="border-b pb-4 last:border-b-0">
            <div className="flex justify-between items-start">
              <div>
                <a href={event.event_url} target="_blank" className="font-medium text-teams-foreground hover:underline">
                  {event.event_title}
                </a>
                <p className="text-xs text-muted-foreground">{event.event_date}</p>
              </div>
            </div>
            <TranslatableText text={event.event_description} className="mt-2 text-sm text-teams-foreground" />
          </div>
        ))}
      </div>
      <CardActions cardName="Community Events" />
    </div>
  );
};

