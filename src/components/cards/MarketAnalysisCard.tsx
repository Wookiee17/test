import React, { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MarketAnalysis } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface MarketAnalysisCardProps {
  data: MarketAnalysis;
}

const MarketAnalysisContent = ({
  data,
  truncate = false,
}: {
  data: MarketAnalysis;
  truncate?: boolean;
}) => (
  <div className="space-y-4 min-w-0">
    {data?.target_market && (
      <div className="min-w-0">
        <h3 className="text-sm text-muted-foreground mb-1">Target Market</h3>
        <TranslatableText
          text={data?.target_market}
          className={`text-sm text-teams-foreground break-words ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.industry_reports_research && (
      <div className="min-w-0">
        <h3 className="text-sm text-muted-foreground mb-1">
          Industry Reports & Research
        </h3>
        <TranslatableText
          text={data?.industry_reports_research}
          className={`text-sm text-teams-foreground break-words ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.market_share_analysis && (
      <div className="min-w-0">
        <h3 className="text-sm text-muted-foreground mb-1">
          Market Share Analysis
        </h3>
        <TranslatableText
          text={data?.market_share_analysis}
          className={`text-sm text-teams-foreground break-words ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.market_challenges && (
      <div className="min-w-0">
        <h3 className="text-sm text-muted-foreground mb-1">
          Market Challenges
        </h3>
        <TranslatableText
          text={data?.market_challenges}
          className={`text-sm text-teams-foreground break-words ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.market_opportunities && (
      <div className="min-w-0">
        <h3 className="text-sm text-muted-foreground mb-1">
          Market Opportunities
        </h3>
        <TranslatableText
          text={data?.market_opportunities}
          className={`text-sm text-teams-foreground break-words ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.citations && data?.citations?.length > 0 && (
      <div className="min-w-0">
        <h3 className="text-sm text-muted-foreground mb-1">Citations</h3>
        <p
          className={`text-sm text-teams-foreground break-all ${
            truncate ? "line-clamp-2" : ""
          }`}
        >
          {data?.citations?.map((citation, index) => (
            <span key={index}>
              {index > 0 && ", "}
              <a
                href={
                  citation.startsWith("http") ? citation : `https://${citation}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="text-teams-link hover:text-teams-link-hover hover:underline"
              >
                {citation}
              </a>
            </span>
          ))}
        </p>
      </div>
    )}
  </div>
);

export default function MarketAnalysisCard({ data }: MarketAnalysisCardProps) {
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

  if (!data) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4 overflow-hidden min-w-0">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Industry insights
      </h2>
      <div
        ref={contentRef}
        className={`min-w-0 ${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <MarketAnalysisContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Industry insights" />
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
                <DialogTitle>Market Analysis Details</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2 min-w-0">
                <MarketAnalysisContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
