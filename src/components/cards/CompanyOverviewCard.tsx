import React from "react";
import { Building2 } from "lucide-react";
import { CompanyOverview } from "@/types";

interface CompanyOverviewCardProps {
  data: CompanyOverview;
}

export default function CompanyOverviewCard({ data }: CompanyOverviewCardProps) {
  if (!data) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4 text-teams-foreground">
      <h2 className="text-lg font-semibold mb-3 flex items-center">
        <Building2 className="w-5 h-5 mr-2 text-teams-accent" />
        Company Overview
      </h2>
      <div className="space-y-4">
        {data.name && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Company Name</h3>
            <p className="text-sm text-teams-foreground capitalize">{data.name.toLowerCase()}</p>
          </div>
        )}
        {data.industry_type && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Industry</h3>
            <p className="text-sm text-teams-foreground capitalize">{data.industry_type.toLowerCase()}</p>
          </div>
        )}
        {data.founding_year && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Founded</h3>
            <p className="text-sm text-teams-foreground">{data.founding_year}</p>
          </div>
        )}
        {data.tagline && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Tagline</h3>
            <p className="text-sm text-teams-foreground">{data.tagline}</p>
          </div>
        )}
        {data.mission && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Mission</h3>
            <p className="text-sm text-teams-foreground">{data.mission}</p>
          </div>
        )}
        {data.vision && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Vision</h3>
            <p className="text-sm text-teams-foreground">{data.vision}</p>
          </div>
        )}
        {data.summary && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Summary</h3>
            <p className="text-sm text-teams-foreground">{data.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}