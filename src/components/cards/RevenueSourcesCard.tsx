import React, { useEffect, useRef, useState } from "react";
import { DollarSign, MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "../ui/CardActions";

interface RevenueSource {
  source: string;
  description: string;
  contribution: string;
}

interface RevenueSourcesCardProps {
  data: RevenueSource[];
}

const RevenueList = ({
  data,
  truncate = false,
}: {
  data: RevenueSource[];
  truncate?: boolean;
}) => (
  <div className="space-y-4">
    {data.map((source, index) => (
      <div
        key={index}
        className="border-b border-teams-border last:border-b-0 pb-4 last:pb-0"
      >
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xs font-medium text-teams-foreground">
            {source.source}
          </h3>
          <span className="text-xs font-semibold text-teams-accent bg-teams-hover px-2 py-1 rounded">
            {source.contribution}
          </span>
        </div>
        <p
          className={`text-sm text-muted-foreground ${
            truncate ? "line-clamp-2" : ""
          }`}
        >
          {source.description}
        </p>
      </div>
    ))}
  </div>
);

export const RevenueSourcesCard = ({ data }: RevenueSourcesCardProps) => {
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

  if (!data || data.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
        <DollarSign className="w-5 h-5 text-teams-accent" />
        Revenue Sources
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <RevenueList data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Revenue Sources"/>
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
                <DialogTitle>Revenue Sources</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <RevenueList data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};

