import { PersonalityInsightsApiResponse } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ContactFollowUpActionsCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactFollowUpActionsCard({ data }: ContactFollowUpActionsCardProps) {
  // Add defensive checks to prevent errors
  if (!data) {
    console.log("Missing data in ContactFollowUpActionsCard");
    return null;
  }
  
  if (!data.follow_up_actions || Object.keys(data.follow_up_actions).length === 0) return null;
  
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Follow-up Actions</h2>
      <div className="space-y-4">
        {Object.entries(data.follow_up_actions).map(([title, description], index) => (
          <div key={index} className="mb-3">
            <h3 className="text-xs font-medium mb-1 text-teams-primary">{title}</h3>
            <TranslatableText text={description as string} className="text-xs text-teams-foreground" />
          </div>
        ))}
      </div>
      <CardActions cardName="Follow-up Actions" />
    </div>
  );
}

