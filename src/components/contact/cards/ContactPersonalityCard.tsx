import { PersonalityInsightsApiResponse } from "@/types";
import CardActions from "@/components/ui/CardActions";

interface ContactPersonalityCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactPersonalityCard({ data }: ContactPersonalityCardProps) {
  // Add defensive checks to prevent "Cannot read properties of undefined (reading 'length')" errors
  if (!data || !data.adjectives || !data.personality_types) {
    console.log("Missing personality data:", data);
    return null;
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Personality Traits</h2>
      <div className="space-y-4">
        {data.adjectives.length > 0 && (
          <div>
            <h3 className="text-xs font-medium mb-2">Key Characteristics</h3>
            <div className="flex flex-wrap gap-2">
              {data.adjectives.map((adj, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-teams-hover text-teams-foreground rounded-md text-xs"
                >
                  {adj}
                </span>
              ))}
            </div>
          </div>
        )}
        {data.personality_types.length > 0 && (
          <div>
            <h3 className="text-xs font-medium mb-2">Personality Types</h3>
            <div className="flex flex-wrap gap-2">
              {data.personality_types.map((type, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-teams-hover text-teams-foreground rounded-md text-xs"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <CardActions cardName="Personality Traits" />
    </div>
  );
}

