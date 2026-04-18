import React from "react";
import { FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { containsMarkdown } from "../../utils/markdownUtils";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface EarningsCallCardProps {
  data?: string[];
}

export default function EarningsCallCard({ data }: EarningsCallCardProps) {
  console.log("EarningsCallCard received data:", data);
  
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <FileText className="w-5 h-5 mr-2 text-teams-accent" />
        Earnings Call Insights
      </h2>
      {data && data.length > 0 ? (
        <div className="space-y-3 text-teams-foreground">
          {data.map((paragraph, index) => {
            const isMarkdown = containsMarkdown(paragraph);
            
            return (
              <div key={index} className="text-xs">
                {isMarkdown ? (
                  <div className="markdown-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {paragraph}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <TranslatableText text={paragraph} />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center h-10 text-muted-foreground text-sm">
          Earnings call insights will be available soon
        </div>
      )}
      <CardActions cardName="Earnings Call Insights" />
    </div>
  );
}

