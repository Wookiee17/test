import React, { useEffect, useRef, useState } from "react";
import { Users, MoreHorizontal, BarChart2 } from "lucide-react";
import { WorkforceOverview } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "../ui/CardActions";
import CompanyInsightsModal from "../company/CompanyInsightsModal";

interface WorkforceCardProps {
  data: WorkforceOverview;
  linkedinUrl?: string;
}


const DepartmentList = ({
  data,
  truncate = false,
}: {
  data: [string, number][];
  truncate?: boolean;
}) => (
  <div className="space-y-2">
    {data.map(([dept, count], index) => (
      <div
        key={index}
        className="flex justify-between items-center py-1 border-b border-teams-border last:border-b-0"
      >
        <span className="text-sm text-teams-foreground">
          {dept
            .split("_")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join(" ")}
        </span>
        <span className="text-sm font-medium text-teams-foreground">
          {count}
        </span>
      </div>
    ))}
  </div>
);

export default function WorkforceCard({ data, linkedinUrl }: WorkforceCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);
  const [insightsModalOpen, setInsightsModalOpen] = useState(false);

  const sortedDepts = data.dept_headcount
    ? Object.entries(data.dept_headcount).sort(
      ([, a], [, b]) => (b || 0) - (a || 0)
    )
    : null;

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

  // Don't render the card if there's no headcount data or if headcount is 0
  if ((!data.total_headcount && data.total_headcount !== 0) || data.total_headcount === 0) return null;

  return (
    <div className="bg-teams p-4 rounded-lg shadow-md mb-4 border border-teams-border text-teams-foreground">
      <h2 className="text-lg font-semibold mb-3 flex items-center justify-between">
        <span className="flex items-center">
          <Users className="w-5 h-5 mr-2 text-teams-accent" />
          Workforce Overview
        </span>
        {linkedinUrl && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInsightsModalOpen(true)}
            className="p-1 h-7 w-7 text-teams-accent hover:bg-teams-accent/10"
            title="View Company Insights"
          >
            <BarChart2 className="w-4 h-4" />
          </Button>
        )}
      </h2>
      <div className="mb-4">
        <h3 className="text-xs text-muted-foreground mb-1">Total Headcount</h3>
        <p className="text-2xl font-semibold text-teams-foreground">
          {data?.total_headcount}
        </p>
      </div>
      {sortedDepts && sortedDepts.length > 0 && (
        <>
          <h3 className="text-xs text-muted-foreground mb-2">
            Department Headcount
          </h3>
          <div
            ref={contentRef}
            className={`${showMore
              ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
              : ""
              }`}
          >
            <DepartmentList data={sortedDepts} truncate={showMore} />
          </div>
          <div className="mt-4 flex justify-between items-center">
            <CardActions cardName="Workforce Overview" />
            {showMore && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-teams-link hover:text-teams-link-hover"
                  >
                    <MoreHorizontal className="w-4 h-4 mr-1" />
                    Show All ({sortedDepts.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Department Headcount</DialogTitle>
                  </DialogHeader>
                  <div className="max-h-[60vh] overflow-y-auto pr-2">
                    <DepartmentList data={sortedDepts} />
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </>
      )}
      {linkedinUrl && (
        <CompanyInsightsModal
          linkedinUrl={linkedinUrl}
          open={insightsModalOpen}
          onOpenChange={setInsightsModalOpen}
        />
      )}
    </div>
  );
}
