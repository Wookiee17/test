import React from "react";
import { TrendingUp } from "lucide-react";
import CardActions from "../ui/CardActions";

export default function YoyGrowthCard() {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <TrendingUp className="w-5 h-5 mr-2 text-teams-accent" />
        YOY Growth
      </h2>
      <div className="flex items-center justify-center h-10 text-muted-foreground text-sm">
        Year-over-year growth metrics will be available soon
      </div>
      <CardActions cardName="YOY Growth" />
    </div>
  );
}

