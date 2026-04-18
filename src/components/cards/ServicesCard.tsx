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
import { Services } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ServicesCardProps {
  data: Services;
}

const ServicesContent = ({
  data,
  truncate = false,
}: {
  data: Services;
  truncate?: boolean;
}) => (
  <div className="space-y-4">
    {data?.pricing?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Pricing</h3>
        <TranslatableText
          text={data?.pricing?.join(", ")}
          className={`text-sm text-teams-foreground ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.subscription?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Subscription</h3>
        <TranslatableText
          text={data?.subscription?.join(", ")}
          className={`text-sm text-teams-foreground ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.support_tiers?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Support Tiers</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.support_tiers?.map((tier, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={tier} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.implementation && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Implementation</h3>
        <TranslatableText
          text={data?.implementation}
          className={`text-sm text-teams-foreground ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.success_metrics?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Success Metrics</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.success_metrics?.map((metric, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={metric} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.customization?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Customization</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.customization?.map((option, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={option} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export default function ServicesCard({ data }: ServicesCardProps) {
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
    data?.pricing?.length > 0 ||
    data?.subscription?.length > 0 ||
    data?.support_tiers?.length > 0 ||
    data?.implementation ||
    data?.success_metrics?.length > 0 ||
    data?.customization?.length > 0;

  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Services
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <ServicesContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Services" />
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
                <DialogTitle>Service Details</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <ServicesContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

