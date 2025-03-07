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
      <div className="space-y-3">
        {data.name && (
          <div>
            <h3 className="font-medium text-teams-foreground">Company Name</h3>
            <p className="text-teams-muted">{data.name}</p>
          </div>
        )}
        {data.industry_type && (
          <div>
            <h3 className="font-medium text-teams-foreground">Industry</h3>
            <p className="text-teams-muted">{data.industry_type}</p>
          </div>
        )}
        {data.founding_year && (
          <div>
            <h3 className="font-medium text-teams-foreground">Founded</h3>
            <p className="text-teams-muted">{data.founding_year}</p>
          </div>
        )}
        {data.tagline && (
          <div>
            <h3 className="font-medium text-teams-foreground">Tagline</h3>
            <p className="text-teams-muted">{data.tagline}</p>
          </div>
        )}
        {data.mission && (
          <div>
            <h3 className="font-medium text-teams-foreground">Mission</h3>
            <p className="text-teams-muted">{data.mission}</p>
          </div>
        )}
        {data.vision && (
          <div>
            <h3 className="font-medium text-teams-foreground">Vision</h3>
            <p className="text-teams-muted">{data.vision}</p>
          </div>
        )}
        {data.summary && (
          <div>
            <h3 className="font-medium text-teams-foreground">Summary</h3>
            <p className="text-teams-muted">{data.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}