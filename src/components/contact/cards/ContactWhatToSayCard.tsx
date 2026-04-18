import { PersonalityInsightsApiResponse } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ContactWhatToSayCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactWhatToSayCard({ data }: ContactWhatToSayCardProps) {
  // Add defensive checks to prevent "Cannot read properties of undefined (reading 'length')" errors
  if (!data || !data.what_to_say) {
    console.log("Missing what_to_say data:", data);
    return null;
  }

  if (data.what_to_say.length === 0) {
    return null;
  }
  
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">What to Say</h2>
      <div className="space-y-4">
        <ul className="space-y-2">
          {data.what_to_say.map((tip, index) => (
            <li key={index} className="text-xs text-teams-foreground flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <TranslatableText text={tip} className="text-xs text-teams-foreground" as="span" />
            </li>
          ))}
        </ul>
      </div>
      <CardActions cardName="What to Say" />
    </div>
  );
}

