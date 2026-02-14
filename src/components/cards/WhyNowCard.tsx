import React from "react";
import { Clock } from "lucide-react";
import CardActions from "../ui/CardActions";

export default function WhyNowCard() {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Clock className="w-5 h-5 mr-2 text-teams-accent" />
        Why Now?
      </h2>
      <div className="flex items-center justify-center h-10 text-muted-foreground text-sm">
        Timing factors and urgency indicators will be available soon
      </div>
      <CardActions cardName="Why Now?" />
    </div>
  );
}

