import React from "react";
import { History } from "lucide-react";
import { Timeline } from "@/types";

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
      <h2 className="text-lg font-semibold mb-3 flex items-center">
        <History className="w-5 h-5 mr-2 text-teams-accent" />
        History & Timeline
      </h2>
      {data.history && (
        <div className="mb-4">
          <h3 className="font-medium mb-2">Company History</h3>
          <p className="text-teams-muted">{data.history}</p>
        </div>
      )}
      {formattedTimelines.length > 0 && (
        <div>
          <h3 className="font-medium mb-2">Key Milestones</h3>
          <div className="space-y-3">
            {formattedTimelines.map((timeline, index) => (
              <div key={index} className="flex items-start">
                <div className="min-w-[60px] font-medium">{timeline.year}</div>
                <div className="flex-1">
                  {timeline.link ? (
                    <a
                      href={timeline.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teams-accent hover:underline"
                    >
                      {timeline.text}
                    </a>
                  ) : (
                    <span className="text-teams-muted">{timeline.text}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.future_milestones && (
        <div className="mt-4">
          <h3 className="font-medium mb-2">Future Milestones</h3>
          <p className="text-teams-muted">{data.future_milestones}</p>
        </div>
      )}
      {data.strategic_planning && (
        <div className="mt-4">
          <h3 className="font-medium mb-2">Strategic Planning</h3>
          <p className="text-teams-muted">{data.strategic_planning}</p>
        </div>
      )}
    </div>
  );
}