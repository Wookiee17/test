import React from "react";
import { Network } from "lucide-react";
import { BusinessEcosystem } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface BusinessEcosystemCardProps {
  data: BusinessEcosystem;
}

export default function BusinessEcosystemCard({ data }: BusinessEcosystemCardProps) {
  if (!data?.partnerships?.length && !data?.revenue_breakdown && !data?.resellers?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Network className="w-5 h-5 mr-2 text-teams-accent" />
        Partners
      </h2>
      <div className="space-y-2">
        {data.partnerships && data.partnerships?.length > 0 && (
          <div className="text-teams-muted">
            <span className="text-xs text-muted-foreground mb-1">Partnerships: </span>
            <TranslatableText text={data.partnerships.join(", ")} className="text-xs text-teams-foreground" />
          </div>
        )}
        {data.revenue_breakdown && (
          <div className="text-teams-muted">
            <span className="text-xs text-muted-foreground mb-1">Revenue Breakdown: </span>
            <TranslatableText text={data.revenue_breakdown} className="text-xs text-teams-foreground" />
          </div>
        )}
        {data.resellers && data.resellers?.length > 0 && (
          <div className="text-teams-muted">
            <span className="text-xs text-muted-foreground mb-1">Resellers: </span>
            <TranslatableText text={data.resellers.join(", ")} className="text-xs text-teams-foreground" />
          </div>
        )}
      </div>
      <CardActions cardName="Partners" />
    </div>
  );
}
