import React, { useEffect, useRef, useState } from "react";
import { ArrowRightSquare, MoreHorizontal } from "lucide-react";
import { FundingEvent } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "../ui/CardActions";

interface FundingEventsCardProps {
  data: FundingEvent[];
}

const FundingEventsList = ({
  data,
  truncate = false,
}: {
  data: FundingEvent[];
  truncate?: boolean;
}) => (
  <ul className="space-y-4">
    {data.map((event) => (
      <li
        key={event.id}
        className="border-b border-teams-border pb-4 last:border-0"
      >
        <div className={`space-y-3 ${truncate ? "line-clamp-4" : ""}`}>
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Date</h3>
            <p className="text-xs text-teams-foreground">
              {event.date?.split("T")[0]}
            </p>
          </div>

          {event?.type && (
            <div>
              <h3 className="text-xs text-muted-foreground mb-1">Type</h3>
              <p className="text-xs text-teams-foreground">{event?.type}</p>
            </div>
          )}

          {event?.investors && (
            <div>
              <h3 className="text-xs text-muted-foreground mb-1">Investors</h3>
              <p className="text-xs text-teams-foreground">
                {event?.investors}
              </p>
            </div>
          )}

          {(event?.amount || event?.currency) && (
            <div>
              <h3 className="text-xs text-muted-foreground mb-1">Amount</h3>
              <p className="text-xs text-teams-foreground">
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
);

export default function FundingEventsCard({ data }: FundingEventsCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const checkHeight = () => {
      if (contentRef.current) {
        setShowMore(contentRef.current.offsetHeight > 450);
      }
    };

    checkHeight();
    window.addEventListener("resize", checkHeight);
    return () => window.removeEventListener("resize", checkHeight);
  }, [data]);

  if (!data || !Array.isArray(data)) return null;
  if (!data.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Funding Events
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[460px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <FundingEventsList data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-end">
        <CardActions cardName="Funding Events" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Funding Events</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <FundingEventsList data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

