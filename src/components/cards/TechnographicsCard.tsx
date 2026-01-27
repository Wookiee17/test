import React from "react";
import Field from "./Field";
import { Technographics } from "@/types";
import CardActions from "../ui/CardActions";

interface TechnographicsCardProps {
  data: Technographics;
}

export default function TechnographicsCard({ data }: TechnographicsCardProps) {
  const hasData =
    data?.crm?.length > 0 ||
    data?.tech_stack?.length > 0 ||
    data?.ai_and_automation?.length > 0 ||
    data?.customer_support_systems?.length > 0;
  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Tech Stack </h2>
      <div className="space-y-4">
        {data?.crm?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">CRM</h3>
            <p className="text-xs text-teams-foreground">{data?.crm?.join(", ")}</p>
          </div>
        )}

        {data?.tech_stack?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Tech Stack</h3>
            <p className="text-xs text-teams-foreground">{data?.tech_stack?.join(", ")}</p>
          </div>
        )}

        {data?.ai_and_automation?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">AI and Automation</h3>
            <p className="text-xs text-teams-foreground">{data?.ai_and_automation?.join(", ")}</p>
          </div>
        )}

        {data?.customer_support_systems?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Customer Support Systems</h3>
            <p className="text-xs text-teams-foreground">{data?.customer_support_systems?.join(", ")}</p>
          </div>
        )}
      </div>
      <CardActions cardName="Technographics" />
    </div>
  );
}
