import React from "react";
import { Users } from "lucide-react";
import { StockInfo } from "@/types";
import CardActions from "../ui/CardActions";

interface InvestorInfoCardProps {
  data: StockInfo["investor_details"];
}

export default function InvestorInfoCard({ data }: InvestorInfoCardProps) {
  // Check if there's any meaningful data to display
  const hasMajorShareholders = data?.major_shareholders?.promoters || 
                              data?.major_shareholders?.fii || 
                              data?.major_shareholders?.dii;
  const hasInstitutionalInvestors = data?.institutional_investors;

  if (!hasMajorShareholders && !hasInstitutionalInvestors) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Users className="w-4 h-4 mr-2 text-teams-accent" />
        Investor Information
      </h2>
      <div className="space-y-4">
        {/* Major Shareholders */}
        {hasMajorShareholders && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Major Shareholders</h3>
            <div className="space-y-1">
              {data?.major_shareholders?.promoters && (
                <p className="text-xs text-teams-foreground">
                  <span className="font-medium">Promoters:</span> {data?.major_shareholders?.promoters}
                </p>
              )}
              {data?.major_shareholders?.fii && (
                <p className="text-xs text-teams-foreground">
                  <span className="font-medium">FII:</span> {data?.major_shareholders?.fii}
                </p>
              )}
              {data?.major_shareholders?.dii && (
                <p className="text-xs text-teams-foreground">
                  <span className="font-medium">DII:</span> {data?.major_shareholders?.dii}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Institutional Investors */}
        {hasInstitutionalInvestors && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Institutional Investors</h3>
            <p className="text-xs text-teams-foreground">{data?.institutional_investors}</p>
          </div>
        )}
      </div>
      <CardActions cardName="Investor Information" />
    </div>
  );
}

