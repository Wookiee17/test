import React from "react";
import { History } from "lucide-react";
import { Timeline } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface HistoryCardProps {
  data: {
    history: string | null;
    timelines: Timeline[];
    future_milestones: string | null;
    strategic_planning: string | null;
  };
}

const formatTimelines = (timelines: Timeline[]) => {
  return timelines
    .filter((timeline) => timeline.year && timeline.text)
    .sort((a, b) => {
      const yearA = parseInt(a.year || "0");
      const yearB = parseInt(b.year || "0");
      return yearB - yearA;
    });
};

export default function HistoryCard({ data }: HistoryCardProps) {
  if (!data.history && (!data.timelines || data.timelines.length === 0)) return null;

  const formattedTimelines = formatTimelines(data.timelines || []);

  return (
    <div className="bg-teams p-4 rounded-lg shadow-md mb-4 border border-teams-border text-teams-foreground">
      <h2 className="text-xs font-semibold mb-3 flex items-center">
        <History className="w-5 h-5 mr-2 text-teams-accent" />
        History & Timeline
      </h2>
      {data?.history && (
        <div className="mb-4">
          <h3 className="text-sm text-muted-foreground mb-1">Company History</h3>
          <TranslatableText text={data?.history} className="text-xs text-teams-foreground" />
        </div>
      )}
      {formattedTimelines.length > 0 && (
        <div>
          <h3 className="text-sm text-muted-foreground mb-1">Key Milestones</h3>
          <div className="space-y-3">
            {formattedTimelines.map((timeline, index) => (
              <div key={index} className="flex items-start">
                <div className="min-w-[60px] text-sm text-teams-foreground">{timeline?.year}</div>
                <div className="flex-1">
                  {timeline?.link ? (
                    <a
                      href={timeline?.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-teams-accent hover:underline"
                    >
                      {timeline?.text}
                    </a>
                  ) : (
                    <TranslatableText as="span" text={timeline?.text} className="text-xs text-teams-foreground" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {data?.future_milestones && (
        <div className="mt-4">
          <h3 className="text-xs text-muted-foreground mb-1">Future Milestones</h3>
          <TranslatableText text={data?.future_milestones} className="text-xs text-teams-foreground" />
        </div>
      )}
      {data?.strategic_planning && (
        <div className="mt-4">
          <h3 className="text-xs text-muted-foreground mb-1">Strategic Planning</h3>
          <TranslatableText text={data?.strategic_planning} className="text-xs text-teams-foreground" />
        </div>
      )}
      <CardActions cardName="History & Timeline" />
    </div>
  );
}
