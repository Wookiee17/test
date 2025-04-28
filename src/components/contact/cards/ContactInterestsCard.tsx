import { PersonalityInsightsApiResponse } from "@/types";

interface ContactInterestsCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactInterestsCard({ data }: ContactInterestsCardProps) {
  if (!data.interests) return null;
  
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Interests</h2>
      <div className="space-y-4">
        <p className="text-sm text-teams-foreground whitespace-pre-line">{data.interests}</p>
      </div>
    </div>
  );
}
