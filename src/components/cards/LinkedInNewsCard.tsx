import React from "react";
import { News } from "@/types";
import { Linkedin } from "lucide-react";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface LinkedInNewsCardProps {
  data: News[];
}

export const LinkedInNewsCard = ({ data }: LinkedInNewsCardProps) => {
  if (!data?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Linkedin className="w-5 h-5 mr-2 text-teams-accent" />
        LinkedIn News
      </h2>
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index}>
            <h3 className="text-xs text-muted-foreground mb-1">{item?.news_title}</h3>
            {item?.news_description && (
              <TranslatableText text={item.news_description} className="text-xs text-teams-foreground" />
            )}
            {item?.citations && item?.citations.length > 0 && (
              <div className="mt-1">
                {item?.citations.map((citation, idx) => (
                  <a
                    key={idx}
                    href={citation}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-teams-accent hover:underline block"
                  >
                    View on LinkedIn
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <CardActions cardName="LinkedIn News" />
    </div>
  );
};

