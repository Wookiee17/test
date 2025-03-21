import React from "react";
import { Users } from "lucide-react";
import { WorkforceOverview } from "@/types";

interface WorkforceCardProps {
  data: WorkforceOverview;
}

export default function WorkforceCard({ data }: WorkforceCardProps) {
  if (!data.total_headcount && !data.dept_headcount) return null;
  const sortedDepts = data.dept_headcount
    ? Object.entries(data.dept_headcount)
        .sort(([, a], [, b]) => (b || 0) - (a || 0))
        .map(([dept, count]) => `${dept}: ${count}`)
    : null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Users className="w-5 h-5 mr-2 text-teams-accent" />
        Workforce Overview
      </h2>
      <div className="space-y-4">
        <div>
          <h3 className="text-xs text-muted-foreground mb-1">Total Headcount</h3>
          <p className="text-sm text-teams-foreground">{data?.total_headcount}</p>
        </div>
        {sortedDepts && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Department Headcount</h3>
            <p className="text-sm text-teams-foreground">{sortedDepts.join(", ")}</p>
          </div>
        )}
      </div>
    </div>
  );
}