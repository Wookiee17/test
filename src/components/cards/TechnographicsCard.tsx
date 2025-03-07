import React from "react";
import Field from "./Field";
import { Technographics } from "@/types";

interface TechnographicsCardProps {
  data: Technographics;
}

export default function TechnographicsCard({ data }: TechnographicsCardProps) {
  const hasData =
    data.crm.length > 0 ||
    data.tech_stack.length > 0 ||
    data.ai_and_automation.length > 0 ||
    data.customer_support_systems.length > 0;
  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Technographics</h2>
      <Field label="CRM" value={data.crm.join(", ")} />
      <Field label="Tech Stack" value={data.tech_stack.join(", ")} />
      <Field label="AI and Automation" value={data.ai_and_automation.join(", ")} />
      <Field
        label="Customer Support Systems"
        value={data.customer_support_systems.join(", ")}
      />
    </div>
  );
}