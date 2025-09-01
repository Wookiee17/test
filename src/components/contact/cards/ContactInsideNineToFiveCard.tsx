import React from "react";
import { Briefcase, ExternalLink } from "lucide-react";
import { PersonalityInsightsResponse } from "@/types";

type Props = {
  data: PersonalityInsightsResponse;
};

export default function ContactInsideNineToFiveCard({ data }: Props) {
  const talks = data.work_related_talks || [];

  if (!talks.length) return null;

  return (
    <div className="bg-teams-hover rounded-lg shadow-sm p-4 border border-teams-divider flex flex-col  mb-4">
      <div className="flex items-center mb-3">
        <Briefcase className="h-5 w-5 text-teams-primary mr-2" />
        <h3 className="text-base font-semibold">Inside the 9-to-5</h3>
      </div>

      <div className="space-y-4">
        {talks.map((item, idx) => (
          <div
            key={`${item.topic}-${idx}`}
            className="rounded-md border border-teams-border p-3 bg-teams"
          >
            <div className="text-sm font-medium text-teams-foreground">
              {item.topic}
            </div>
            {item.what_to_talk_about && (
              <p className="text-sm text-muted-foreground mt-1">
                {item.what_to_talk_about}
              </p>
            )}
            {item.linkedin_url && (
              <a
                href={item.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-teams-primary hover:underline mt-2"
              >
                View source
                <ExternalLink className="h-3.5 w-3.5 ml-1" />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
