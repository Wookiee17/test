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
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">
        Funding Events
      </h2>
      <ul className="space-y-4">
        {data.map((event) => (
          <li
            key={event.id}
            className="border-b border-teams-border pb-4 last:border-0"
          >
            <div className="space-y-3">
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">Date</h3>
                <p className="text-sm text-teams-foreground">
                  {event.date?.split("T")[0]}
                </p>
              </div>

              {event?.type && (
                <div>
                  <h3 className="text-xs text-muted-foreground mb-1">Type</h3>
                  <p className="text-sm text-teams-foreground">{event?.type}</p>
                </div>
              )}

              {event?.investors && (
                <div>
                  <h3 className="text-xs text-muted-foreground mb-1">
                    Investors
                  </h3>
                  <p className="text-sm text-teams-foreground">
                    {event?.investors}
                  </p>
                </div>
              )}

              {(event?.amount || event?.currency) && (
                <div>
                  <h3 className="text-xs text-muted-foreground mb-1">Amount</h3>
                  <p className="text-sm text-teams-foreground">
                    {event?.amount && event?.currency
                      ? `${event?.amount} ${event?.currency}`
                      : event?.amount || event?.currency || ""}
                  </p>
                </div>
              )}

              {event?.news_url && (
                <div>
                  <a
                    href={event?.news_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-teams-accent hover:underline flex items-center"
                  >
                    <ArrowRightSquare className="w-3 h-3 mr-1" />
                    View News
                  </a>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
