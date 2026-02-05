import React from "react";
import { LineChart } from "lucide-react";
import CardActions from "../ui/CardActions";

export default function CompetitorFinanceCard() {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <LineChart className="w-5 h-5 mr-2 text-teams-accent" />
        Competitor Financial Intelligence
      </h2>
      <div className="flex items-center justify-center h-10 text-muted-foreground text-sm">
        Competitor financial insights will be available soon
      </div>
      <CardActions cardName="Competitor Financial Intelligence" />
    </div>
  );
}

