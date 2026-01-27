import React from "react";
import CardActions from "../ui/CardActions";
import { UserPlus } from "lucide-react";

export default function LinkedInHiresCard() {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <UserPlus className="w-5 h-5 mr-2 text-teams-accent" />
        LinkedIn New Hires
      </h2>
      <div className="flex items-center justify-center h-10 text-muted-foreground text-sm">
        Recent hiring activity will be available soon
      </div>
      <CardActions cardName="LinkedIn New Hires" />
    </div>
  );
}

