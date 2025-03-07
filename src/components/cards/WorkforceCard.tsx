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
      <div className="space-y-2">
        <div className="text-teams-muted">
          <span className="font-medium text-teams-foreground">Total Headcount: </span>
          {data.total_headcount}
        </div>
        {sortedDepts && (
          <div className="text-teams-muted">
            <span className="font-medium text-teams-foreground">Department Headcount: </span>
            {sortedDepts.join(", ")}
          </div>
        )}
      </div>
    </div>
  );
}