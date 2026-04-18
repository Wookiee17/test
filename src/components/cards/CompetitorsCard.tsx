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
import { Competitor } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface CompetitorsCardProps {
  data: Competitor[];
}

const formatCompetitor = (competitor: Competitor) => {
  const sections = [
    `Name: ${competitor.competitor_name}`,
    `Products: ${competitor.products.join(", ")}`,
    `Positioning: ${competitor.competitive_positioning}`,
    `USP: ${competitor.usp}`,
    `Features: ${competitor.features.join(", ")}`,
    `Customer Wins: ${competitor.customer_wins.join(", ")}`,
    `Strengths: ${competitor.strengths}`,
    `Weaknesses: ${competitor.weaknesses}`,
    `Pricing: ${competitor.pricing_comparison}`,
  ];
  return sections.join("\n");
};

const formatCompetitors = (competitors: Competitor[]) => {
  if (!Array.isArray(competitors) || competitors.length === 0) return null;
  return competitors.map(formatCompetitor).join("\n\n");
};

const CompetitorDetails = ({
  competitor,
  truncate = false,
}: {
  competitor: Competitor;
  truncate?: boolean;
}) => (
  <div className="space-y-2">
    <h3 className="text-xs font-medium text-teams-foreground">
      {competitor?.competitor_name}
    </h3>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Products</h4>
      <p
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      >
        {competitor?.products?.join(", ")}
      </p>
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Positioning</h4>
      <TranslatableText
        text={competitor?.competitive_positioning}
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      />
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">USP</h4>
      <TranslatableText
        text={competitor?.usp}
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      />
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Features</h4>
      <p
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      >
        {competitor?.features?.join(", ")}
      </p>
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Customer Wins</h4>
      <p
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      >
        {competitor?.customer_wins?.join(", ")}
      </p>
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Strengths</h4>
      <TranslatableText
        text={competitor?.strengths}
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      />
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Weaknesses</h4>
      <TranslatableText
        text={competitor?.weaknesses}
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      />
    </div>

    <div>
      <h4 className="text-xs text-muted-foreground mb-1">Pricing</h4>
      <TranslatableText
        text={competitor?.pricing_comparison}
        className={`text-sm text-teams-foreground ${
          truncate ? "line-clamp-2" : ""
        }`}
      />
    </div>
  </div>
);

export default function CompetitorsCard({ data }: CompetitorsCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const checkHeight = () => {
      if (contentRef.current) {
        setShowMore(contentRef.current.scrollHeight > 450);
      }
    };

    checkHeight();

    const resizeObserver = new ResizeObserver(() => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        checkHeight();
      }, 150);
    });

    if (contentRef.current) {
      resizeObserver.observe(contentRef.current);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      resizeObserver.disconnect();
    };
  }, [data]);

  if (!data?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Competitors
      </h2>
      <div
        ref={contentRef}
        className={`space-y-6 ${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        {data.map((competitor, index) => (
          <CompetitorDetails
            key={index}
            competitor={competitor}
            truncate={showMore}
          />
        ))}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Competitors" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Competitor Details</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <div className="space-y-6">
                  {data.map((competitor, index) => (
                    <CompetitorDetails key={index} competitor={competitor} />
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

