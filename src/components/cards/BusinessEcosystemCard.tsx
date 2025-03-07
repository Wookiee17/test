import React from "react";
import { Network } from "lucide-react";
import { BusinessEcosystem } from "@/types";

interface BusinessEcosystemCardProps {
  data: BusinessEcosystem;
}

export default function BusinessEcosystemCard({ data }: BusinessEcosystemCardProps) {
  if (data.partnerships.length === 0 && !data.revenue_breakdown && data.resellers.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Network className="w-5 h-5 mr-2 text-teams-accent" />
        Business Ecosystem
      </h2>
      <div className="space-y-2">
        {data.partnerships && data.partnerships.length > 0 && (
          <div className="text-teams-muted">
            <span className="font-medium text-teams-foreground">Partnerships: </span>
            {data.partnerships.join(", ")}
          </div>
        )}
        {data.revenue_breakdown && (
          <div className="text-teams-muted">
            <span className="font-medium text-teams-foreground">Revenue Breakdown: </span>
            {data.revenue_breakdown}
          </div>
        )}
        {data.resellers && data.resellers.length > 0 && (
          <div className="text-teams-muted">
            <span className="font-medium text-teams-foreground">Resellers: </span>
            {data.resellers.join(", ")}
          </div>
        )}
      </div>
    </div>
  );
}