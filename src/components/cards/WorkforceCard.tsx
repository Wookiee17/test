import React from "react";
import { Users } from "lucide-react";
import { WorkforceOverview } from "@/types";

interface WorkforceCardProps {
  data: WorkforceOverview;
}

export default function WorkforceCard({ data }: WorkforceCardProps) {
  if (!data.total_headcount && !data.dept_headcount) return null;
  const formatDepartmentName = (name: string) => {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const sortedDepts = data.dept_headcount
    ? Object.entries(data.dept_headcount)
        .sort(([, a], [, b]) => (b || 0) - (a || 0))
    : null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Users className="w-5 h-5 mr-2 text-teams-accent" />
        Workforce Overview
      </h2>
      <div className="space-y-4">
        <div className="mb-4">
          <h3 className="text-xs text-muted-foreground mb-1">Total Headcount</h3>
          <p className="text-2xl font-semibold text-teams-foreground">{data?.total_headcount}</p>
        </div>
        {sortedDepts && sortedDepts.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-2">Department Headcount</h3>
            <div className="space-y-2">
              {sortedDepts.map(([dept, count], index) => (
                <div key={index} className="flex justify-between items-center py-1 border-b border-teams-border last:border-b-0">
                  <span className="text-sm text-teams-foreground">{formatDepartmentName(dept)}</span>
                  <span className="text-sm font-medium text-teams-foreground">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}