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
import { IntellectualProperty } from "@/types";
import CardActions from "../ui/CardActions";

interface IntellectualPropertyCardProps {
  data: IntellectualProperty;
}

const IntellectualPropertyContent = ({
  data,
  truncate = false,
}: {
  data: IntellectualProperty;
  truncate?: boolean;
}) => (
  <div className="space-y-4">
    {data?.patents_intellectual?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">
          Patents & Intellectual Property
        </h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.patents_intellectual?.map((patent, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              {patent}
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.patent_details?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Patent Details</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.patent_details?.map((detail, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              {detail}
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.innovation_summary && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">
          Innovation Summary
        </h3>
        <p
          className={`text-sm text-teams-foreground ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.innovation_summary}
        </p>
      </div>
    )}

    {data?.licensing_options?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">
          Licensing Options
        </h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.licensing_options?.map((option, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              {option}
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.protected_markets?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">
          Protected Markets
        </h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.protected_markets?.map((market, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              {market}
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export default function IntellectualPropertyCard({
  data,
}: IntellectualPropertyCardProps) {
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

  const hasData =
    data?.patents_intellectual?.length > 0 ||
    data?.patent_details?.length > 0 ||
    data?.innovation_summary ||
    data?.licensing_options?.length > 0 ||
    data?.protected_markets?.length > 0;

  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Intellectual Property
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <IntellectualPropertyContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-end">
        <CardActions cardName="Intellectual Property" />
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
                <DialogTitle>Intellectual Property Details</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <IntellectualPropertyContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

