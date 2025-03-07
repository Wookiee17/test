import React from "react";
import { Newspaper, ArrowRightSquare } from "lucide-react";
import { FundingEvent } from "@/types";

interface FundingEventsCardProps {
  data: FundingEvent[];
}

export default function FundingEventsCard({ data }: FundingEventsCardProps) {
  if (!data || !Array.isArray(data)) return null;
  if (!data.length) return null;
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Funding Events</h2>
      <ul className="space-y-4">
        {data.map((event) => (
          <li key={event.id} className="border-b border-teams-border pb-2 last:border-0">
            <div className="flex items-center">
              <Newspaper className="w-5 h-5 mr-2 text-teams-accent" />
              <div>
                <p className="text-sm text-teams-muted">Date</p>
                <p className="text-base text-teams-foreground">
                  {event.date?.split("T")[0]}
                </p>
              </div>
            </div>
            {event.type && (
              <>
                <p className="text-sm text-teams-muted">Type</p>
                <p className="text-base text-teams-foreground">{event.type}</p>
              </>
            )}
            {event.investors && (
              <>
                <p className="text-sm text-teams-muted">Investors</p>
                <p className="text-base text-teams-foreground">{event.investors}</p>
              </>
            )}
            {(event.amount || event.currency) && (
              <>
                <p className="text-sm text-teams-muted">Amount</p>
                <p className="text-base text-teams-foreground">
                  {event.amount && event.currency
                    ? `${event.amount} ${event.currency}`
                    : event.amount || event.currency || ""}
                </p>
              </>
            )}
            {event.news_url && (
              <div className="mt-2">
                <a
                  href={event.news_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teams-accent hover:underline flex items-center text-sm"
                >
                  <ArrowRightSquare className="w-4 h-4 mr-1" />
                  View News
                </a>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}