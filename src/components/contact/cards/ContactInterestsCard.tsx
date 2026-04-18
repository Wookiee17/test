import { PersonalityInsightsApiResponse } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ContactInterestsCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactInterestsCard({ data }: ContactInterestsCardProps) {
  // Add defensive checks to prevent errors
  if (!data) {
    console.log("Missing data in ContactInterestsCard");
    return null;
  }
  
  if (!data.interests) return null;
  
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Interests</h2>
      <div className="space-y-4">
        <TranslatableText text={data.interests} className="text-xs text-teams-foreground whitespace-pre-line" />
      </div>
      <CardActions cardName="Interests" />
    </div>
  );
}

