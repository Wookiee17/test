import { PersonalityInsightsApiResponse } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ContactCommunicationCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactCommunicationCard({ data }: ContactCommunicationCardProps) {
  // Add defensive checks to prevent errors
  if (!data) {
    console.log("Missing data in ContactCommunicationCard");
    return null;
  }

  // Log the data to see what's coming through
  console.log("ContactCommunicationCard data:", data);

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Communication Style</h2>
      <div className="space-y-4">
        {data.communication_advice && (
          <div>
            <TranslatableText text={data.communication_advice} className="text-xs text-teams-foreground" />
          </div>
        )}
      </div>
      <CardActions cardName="Communication Style" />
    </div>
  );
}

