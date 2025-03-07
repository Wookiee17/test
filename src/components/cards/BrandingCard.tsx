import React from "react";
import { Phone } from "lucide-react";
import Field from "./Field";
import { BrandingOperations } from "@/types";

interface BrandingCardProps {
  data: BrandingOperations;
}

export default function BrandingCard({ data }: BrandingCardProps) {
  if (!data) return null;
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Branding and Operations</h2>
      {data.logo && (
        <img src={data.logo} alt="Company Logo" className="w-16 h-16 mb-2" />
      )}
      {data.contact_details && (
        <div className="flex items-center mb-2">
          <Phone className="w-5 h-5 mr-2 text-teams-accent" />
          <div className="text-teams-foreground">{data.contact_details}</div>
        </div>
      )}
      {data.domain && (
        <p className="text-base text-teams-foreground mb-2">{data.domain}</p>
      )}
      <div className="space-y-2">
        <div className="text-teams-muted">
          <span className="font-medium text-teams-foreground">Headquarters: </span>
          {data.headquarters}
        </div>
        {data.other_locations && (
          <div className="text-teams-muted">
            <span className="font-medium text-teams-foreground">Other Locations: </span>
            {data.other_locations.join(", ")}
          </div>
        )}
        {data.corporate_hierarchy && (
          <div className="text-teams-muted">
            <span className="font-medium text-teams-foreground">Corporate Hierarchy: </span>
            {data.corporate_hierarchy}
          </div>
        )}
      </div>
    </div>
  );
}