import React from "react";
import { Leaf } from "lucide-react";
import { CorporateInfo } from "@/types";

interface CorporateInfoCardProps {
  data: CorporateInfo;
}

export default function CorporateInfoCard({ data }: CorporateInfoCardProps) {
  if (!data) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Leaf className="w-4 h-4 mr-2 text-teams-accent" />
        Corporate Information
      </h2>
      <div className="space-y-4">
        {/* Sustainability */}
        {data.sustainability && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Sustainability</h3>
            <div className="space-y-2">
              {data.sustainability?.focus_areas?.length > 0 && (
                <div>
                  <h4 className="text-xs text-muted-foreground">Focus Areas</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    {data.sustainability?.focus_areas?.map((area, index) => (
                      <li key={index} className="text-sm text-teams-foreground">{area}</li>
                    ))}
                  </ul>
                </div>
              )}
              {data.sustainability?.carbon_neutrality?.status && (
                <div>
                  <h4 className="text-xs text-muted-foreground">Carbon Neutrality</h4>
                  <p className="text-sm text-teams-foreground">{data.sustainability?.carbon_neutrality?.status}</p>
                  {data.sustainability?.carbon_neutrality?.methods && (
                    <p className="text-sm text-teams-foreground mt-1">{data.sustainability?.carbon_neutrality?.methods}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Community Engagement */}
        {data.community_engagement && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Community Engagement</h3>
            <div className="space-y-2">
              {data.community_engagement?.csr_focus_areas?.length > 0 && (
                <div>
                  <h4 className="text-xs text-muted-foreground">CSR Focus Areas</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    {data.community_engagement?.csr_focus_areas?.map((area, index) => (
                      <li key={index} className="text-sm text-teams-foreground">{area}</li>
                    ))}
                  </ul>
                </div>
              )}
              {data.community_engagement?.social_impact && (
                <div>
                  <h4 className="text-xs text-muted-foreground">Social Impact</h4>
                  <p className="text-sm text-teams-foreground">{data.community_engagement?.social_impact}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Compliance and Ethics */}
        {data.compliance_and_ethics && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Compliance & Ethics</h3>
            <div className="space-y-2">
              {data.compliance_and_ethics?.certifications?.length > 0 && (
                <div>
                  <h4 className="text-xs text-muted-foreground">Certifications</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    {data.compliance_and_ethics?.certifications?.map((cert, index) => (
                      <li key={index} className="text-sm text-teams-foreground">{cert}</li>
                    ))}
                  </ul>
                </div>
              )}
              {data.compliance_and_ethics?.ethical_recognition && (
                <div>
                  <h4 className="text-xs text-muted-foreground">Recognition</h4>
                  <p className="text-sm text-teams-foreground">{data.compliance_and_ethics?.ethical_recognition}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
