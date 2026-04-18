import React from "react";
import { Briefcase, ExternalLink } from "lucide-react";
import { PersonalityInsightsResponse } from "@/types";
import { TranslatableText } from "@/components/common/TranslatableText";

// Function to open URLs without referrer
const openWithoutReferrer = (url: string) => {
  const newWindow = window.open(url, '_blank', 'noreferrer');
  if (newWindow) newWindow.opener = null; // extra security
};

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
        <h3 className="text-xs font-semibold">Inside the 9-to-5</h3>
      </div>

      <div className="space-y-4">
        {talks.map((item, idx) => (
          <div
            key={`${item.topic}-${idx}`}
            className="rounded-md border border-teams-border p-3 bg-teams"
          >
            <div className="text-xs font-medium text-teams-foreground">
              {item.topic}
            </div>
            {item.what_to_talk_about && (
              <div className="mt-1">
                <TranslatableText text={item.what_to_talk_about} className="text-xs text-muted-foreground" />
              </div>
            )}
            {item.linkedin_url && (
              <button
                onClick={() => openWithoutReferrer(item.linkedin_url!)}
                className="inline-flex items-center text-xs text-teams-primary hover:underline mt-2 cursor-pointer"
              >
                View source
                <ExternalLink className="h-3.5 w-3.5 ml-1" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

