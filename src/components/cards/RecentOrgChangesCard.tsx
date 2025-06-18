import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RecentOrgChange } from "@/types";
import CardActions from "../ui/CardActions";

interface RecentOrgChangesCardProps {
  changes: RecentOrgChange[];
}

const OrgChangesList = ({
  changes,
  truncate = false,
}: {
  changes: RecentOrgChange[];
  truncate?: boolean;
}) => (
  <div className="space-y-4">
    {changes.map((change, index) => (
      <div key={index} className="border-b pb-4 last:border-b-0">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-medium text-teams-foreground">
              {change?.change_type}
            </h4>
            <p className="text-xs text-muted-foreground">{change?.date}</p>
          </div>
        </div>
        <p className={`mt-2 text-sm ${truncate ? "line-clamp-2" : ""}`}>
          {change?.details}
        </p>
        {change?.sales_impact && (
          <p
            className={`mt-2 text-sm font-medium ${
              truncate ? "line-clamp-2" : ""
            }`}
          >
            Sales Impact:{" "}
            <span className="text-sm text-teams-foreground">
              {change?.sales_impact}
            </span>
          </p>
        )}
        {change?.source && (
          <a
            href={change?.source}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 text-xs text-teams-foreground hover:underline block"
          >
            Source: {change?.source}
          </a>
        )}
      </div>
    ))}
  </div>
);

export const RecentOrgChangesCard = ({
  changes,
}: RecentOrgChangesCardProps) => {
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
  }, [changes]);

  if (!changes?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">
        Recent Organizational Changes
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <OrgChangesList changes={changes} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Recent Organizational Changes" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({changes.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Recent Organizational Changes</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <OrgChangesList changes={changes} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};
