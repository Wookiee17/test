import { PersonalityInsightsApiResponse } from "@/types";

interface ContactCommunicationCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactCommunicationCard({ data }: ContactCommunicationCardProps) {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Communication Style</h2>
      <div className="space-y-4">
        {data.communication_advice && (
          <div>
            <p className="text-sm text-teams-foreground">{data.communication_advice}</p>
          </div>
        )}
      </div>
    </div>
  );
}
