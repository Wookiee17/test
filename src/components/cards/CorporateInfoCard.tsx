import React, { useEffect, useRef, useState } from "react";
import { Leaf, MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CorporateInfo } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface CorporateInfoCardProps {
  data: CorporateInfo;
}

const CorporateInfoContent = ({
  data,
  truncate = false,
}: {
  data: CorporateInfo;
  truncate?: boolean;
}) => (
  <div className="space-y-4">
    {/* Sustainability */}
    {data.sustainability && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Sustainability</h3>
        <div className="space-y-2">
          {data.sustainability?.focus_areas?.length > 0 && (
            <div>
              <h4 className="text-xs text-muted-foreground">Focus Areas</h4>
              <ul
                className={`list-disc pl-4 space-y-1 ${
                  truncate ? "line-clamp-3" : ""
                }`}
              >
                {data.sustainability?.focus_areas?.map((area, index) => (
                  <li key={index} className="text-xs text-teams-foreground">
                    <TranslatableText as="span" text={area} className="text-xs text-teams-foreground" />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.sustainability?.carbon_neutrality?.status && (
            <div>
              <h4 className="text-xs text-muted-foreground">
                Carbon Neutrality
              </h4>
              <TranslatableText
                text={data.sustainability?.carbon_neutrality?.status}
                className={`text-sm text-teams-foreground ${
                  truncate ? "line-clamp-2" : ""
                }`}
              />
              {data.sustainability?.carbon_neutrality?.methods && (
                <TranslatableText
                  text={data.sustainability?.carbon_neutrality?.methods}
                  className={`text-sm text-teams-foreground mt-1 ${
                    truncate ? "line-clamp-2" : ""
                  }`}
                />
              )}
            </div>
          )}
        </div>
      </div>
    )}

    {/* Community Engagement */}
    {data.community_engagement && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">
          Community Engagement
        </h3>
        <div className="space-y-2">
          {data.community_engagement?.csr_focus_areas?.length > 0 && (
            <div>
              <h4 className="text-xs text-muted-foreground">CSR Focus Areas</h4>
              <ul
                className={`list-disc pl-4 space-y-1 ${
                  truncate ? "line-clamp-3" : ""
                }`}
              >
                {data.community_engagement?.csr_focus_areas?.map(
                  (area, index) => (
                    <li key={index} className="text-xs text-teams-foreground">
                      <TranslatableText as="span" text={area} className="text-xs text-teams-foreground" />
                    </li>
                  )
                )}
              </ul>
            </div>
          )}
          {data.community_engagement?.social_impact && (
            <div>
              <h4 className="text-xs text-muted-foreground">Social Impact</h4>
              <TranslatableText
                text={data.community_engagement?.social_impact}
                className={`text-sm text-teams-foreground ${
                  truncate ? "line-clamp-2" : ""
                }`}
              />
            </div>
          )}
        </div>
      </div>
    )}

    {/* Compliance and Ethics */}
    {data.compliance_and_ethics && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">
          Compliance & Ethics
        </h3>
        <div className="space-y-2">
          {data.compliance_and_ethics?.certifications?.length > 0 && (
            <div>
              <h4 className="text-xs text-muted-foreground">Certifications</h4>
              <ul
                className={`list-disc pl-4 space-y-1 ${
                  truncate ? "line-clamp-3" : ""
                }`}
              >
                {data.compliance_and_ethics?.certifications?.map(
                  (cert, index) => (
                    <li key={index} className="text-xs text-teams-foreground">
                      <TranslatableText as="span" text={cert} className="text-xs text-teams-foreground" />
                    </li>
                  )
                )}
              </ul>
            </div>
          )}
          {data.compliance_and_ethics?.ethical_recognition && (
            <div>
              <h4 className="text-xs text-muted-foreground">Recognition</h4>
              <TranslatableText
                text={data.compliance_and_ethics?.ethical_recognition}
                className={`text-sm text-teams-foreground ${
                  truncate ? "line-clamp-2" : ""
                }`}
              />
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);

export default function CorporateInfoCard({ data }: CorporateInfoCardProps) {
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
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Leaf className="w-4 h-4 mr-2 text-teams-accent" />
        Company Wide Priorities
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <CorporateInfoContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-end">
        <CardActions cardName="Company Wide Priorities"/>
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
                <DialogTitle>Corporate Information</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <CorporateInfoContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

