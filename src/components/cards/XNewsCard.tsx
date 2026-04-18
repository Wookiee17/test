import React from "react";
import { News } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface XNewsCardProps {
  data: News[];
}


const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const XNewsCard = ({ data }: XNewsCardProps) => {
  if (!data?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <XIcon className="w-5 h-5 mr-2 text-teams-accent" />
        X (Twitter) News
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
                    View on X
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <CardActions cardName="X (Twitter) News" />
    </div>
  );
};

