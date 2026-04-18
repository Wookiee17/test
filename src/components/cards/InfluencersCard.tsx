import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Loader2 } from "lucide-react";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface InfluencersCardProps {
  data:
    | Array<{
        name: string;
        role: string;
        influence: string;
        citations: string[] | null;
      }>
    | null
    | undefined;
}

export default function InfluencersCard({ data }: InfluencersCardProps) {
  if (!data) {
    return (
      <Card className="w-full h-[300px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </Card>
    );
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Key Influencers
      </h2>
      <div className="space-y-4">
        <div className="space-y-4">
          {data.map((influencer, index) => (
            <div key={index} className="border-b last:border-0 pb-3 last:pb-0">
              <div className="flex flex-col space-y-1">
                <h3 className="font-semibold">{influencer.name}</h3>
                <p className="text-xs text-teams-foreground">{influencer.role}</p>
                {influencer.influence && (
                  <TranslatableText text={influencer.influence} className="text-xs text-teams-foreground" />
                )}
                {influencer.citations && influencer.citations.length > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    <div>Source:</div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {influencer.citations.map((citation, citationIndex) => (
                        <a
                          key={citationIndex}
                          href={citation}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teams-link hover:text-teams-link-hover inline-flex items-center gap-0.5"
                        >
                          {new URL(citation).hostname}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <CardActions cardName="Key Influencers" />
    </div>
  );
}

